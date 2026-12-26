
import system from '@/config/system.json';
import type { Workload, Estimate, CostLine } from './types';

const cfg = system as any;
const money = (n: number) => Math.round(n * 100) / 100;
const ceil = Math.ceil;

const valid = (w: Workload) => {
  if (!w || !Array.isArray(w.traffic) || w.traffic.length !== 24) {
    throw new Error('Traffic must contain exactly 24 hourly values.');
  }

  if (![w.users, w.storageGb, w.dataOutGb, ...w.traffic].every(Number.isFinite)) {
    throw new Error('All numeric inputs must be valid numbers.');
  }

  if (w.users < 1 || w.storageGb < 0 || w.dataOutGb < 0 ||
      w.traffic.some(x => x < 0)) {
    throw new Error('Users must be at least 1; storage, transfer and traffic cannot be negative.');
  }
};

const line = (compute: number, w: Workload): CostLine => {
  const storage = money(w.storageGb * cfg.rateCard.storagePerGbMonth);
  const transfer = money(w.dataOutGb * cfg.rateCard.dataOutPerGb);

  return {
    compute: money(compute),
    storage,
    transfer,
    total: money(compute + storage + transfer)
  };
};

const getInstances = (
  traffic: number[],
  capacity: number,
  target: number,
  minimum: number
): number[] => traffic.map(req =>
  Math.max(minimum, ceil(req / (capacity * target)))
);

export function estimateWorkload(w: Workload): Estimate {
  valid(w);

  const r = cfg.rateCard;
  const target = cfg.targetUtilisation;
  const min = cfg.minimumInstances;
  const monthHours = cfg.monthHours;
  const monthDays = cfg.monthDays ?? 30;
  const delay = Math.max(0, Math.floor(cfg.scaleUpDelayHours ?? 1));

  const peak = Math.max(...w.traffic);

  // Select the smallest VM size that can handle the peak with one instance.
  const vm = r.iaas.find(
    (v: any) => v.capacityRps * target >= peak
  ) ?? r.iaas[r.iaas.length - 1];

  // On-demand IaaS
  const iaasNeeded = getInstances(
    w.traffic, vm.capacityRps, target, min
  );

  const iaasInstanceHours = iaasNeeded.reduce((sum, n) => sum + n, 0);
  const iaasCompute = iaasInstanceHours * monthDays * vm.hourlyPrice;
  const peakIaasInstances = Math.max(...iaasNeeded);

  // Reserved IaaS: reserve enough instances for peak demand.
  const reservedCompute =
    peakIaasInstances *
    vm.hourlyPrice *
    (1 - r.reservedDiscount) *
    monthHours;

  // PaaS
  const paasNeeded = getInstances(
    w.traffic, r.paas.capacityRps, target, min
  );

  const paasInstanceHours = paasNeeded.reduce((sum, n) => sum + n, 0);
  const paasCompute = paasInstanceHours * monthDays * r.paas.hourlyPrice;

  // SaaS
  const saasCompute = w.users * r.saasPricePerUser;

  // On-premise
 const onPremInstances = Math.max(
  min,
  ceil(peak / (r.onPremise.capacityRps * target))
);

const onPremCompute =
  onPremInstances *
  (
    r.onPremise.serverOneTimeCost / r.onPremise.amortisationMonths +
    r.onPremise.monthlyPowerUpkeep
  );
  // Recommendation
  let serviceModel = 'PaaS';

  if (w.needsOsControl) {
    serviceModel = 'IaaS';
  } else if (
    peak <= r.paas.capacityRps * target &&
    w.storageGb <= 100
  ) {
    serviceModel = 'SaaS';
  }

  const deploymentModel = w.dataMustStayOnCampus ? 'Private' : 'Public';

  const reasons: string[] = [];

  reasons.push(
    w.needsOsControl
      ? 'OS-level control is required, so IaaS is recommended.'
      : 'OS-level control is not required, so a managed platform reduces administration.'
  );

  reasons.push(
    w.dataMustStayOnCampus
      ? 'The data must remain on campus, so Private Cloud is recommended.'
      : 'No campus-only data restriction was selected, so Public Cloud is recommended.'
  );

  if (peak > r.paas.capacityRps * target) {
    reasons.push('Peak demand is above one PaaS instance target capacity; the simulator scales instances.');
  }

  // Elasticity simulation with configurable scale-up delay.
  const rows: Estimate['elasticity']['rows'] = [];

  for (let h = 0; h < 24; h++) {
    const sourceHour = h - delay;

    const available = sourceHour >= 0
      ? Math.max(min, paasNeeded[sourceHour])
      : min;

    rows.push({
      hour: h,
      requests: w.traffic[h],
      needed: paasNeeded[h],
      available,
      fixedPeak: Math.max(...paasNeeded),
      breach: paasNeeded[h] > available
    });
  }

  const peakInstances = Math.max(...paasNeeded);
  const usedHours = paasNeeded.reduce((sum, n) => sum + n, 0);
  const totalFixedHours = peakInstances * 24;

  const fixedComputeCost =
    peakInstances * monthHours * r.paas.hourlyPrice;

  const elasticComputeCost =
    usedHours * monthDays * r.paas.hourlyPrice;

  const moneySaved = Math.max(0, fixedComputeCost - elasticComputeCost);

  const wastePercent = totalFixedHours
    ? Math.max(0, (totalFixedHours - usedHours) / totalFixedHours * 100)
    : 0;

  // Automatically find the cheapest reserved + on-demand IaaS combination.
  let bestMixed = {
    baseInstances: min,
    reservedCompute: Infinity,
    onDemandCompute: 0,
    total: Infinity
  };

  for (const candidate of r.iaas) {
    const needed = getInstances(
      w.traffic,
      candidate.capacityRps,
      target,
      min
    );

    const candidatePeak = Math.max(...needed);

    for (let base = min; base <= candidatePeak; base++) {
      const reserved =
        base *
        candidate.hourlyPrice *
        (1 - r.reservedDiscount) *
        monthHours;

      const onDemand = needed.reduce(
        (sum, n) => sum + Math.max(0, n - base),
        0
      ) * monthDays * candidate.hourlyPrice;

      const total = reserved + onDemand;

      if (total < bestMixed.total) {
        bestMixed = {
          baseInstances: base,
          reservedCompute: reserved,
          onDemandCompute: onDemand,
          total
        };
      }
    }
  }

  // Break-even calculation: common storage and transfer costs cancel.
  const monthlyUpkeep =
  onPremInstances * r.onPremise.monthlyPowerUpkeep;

const upfrontCost =
  onPremInstances * r.onPremise.serverOneTimeCost;

const breakEvenMonth = iaasCompute > monthlyUpkeep
  ? ceil(upfrontCost / (iaasCompute - monthlyUpkeep))
  : null;
  return {
    recommendation: {
      serviceModel,
      deploymentModel,
      reasons
    },

    costs: {
      onDemandIaas: line(iaasCompute, w),
      reservedIaas: line(reservedCompute, w),
      paas: line(paasCompute, w),
      saas: line(saasCompute, w),
      onPremise: line(onPremCompute, w)
    },

    elasticity: {
      rows,
      peakInstances,
      wastePercent: money(wastePercent),
      moneySaved: money(moneySaved),
      breachHours: rows.filter(x => x.breach).map(x => x.hour),
      elasticComputeCost: money(elasticComputeCost),
      fixedComputeCost: money(fixedComputeCost)
    },

    bonus: {
      baseInstances: bestMixed.baseInstances,
      mixedReservedCompute: money(bestMixed.reservedCompute),
      mixedOnDemandCompute: money(bestMixed.onDemandCompute),
      mixedPlanCompute: money(bestMixed.total),
      breakEvenMonth
    }
  };
}

export const SYSTEM_PARAMETERS = {
  targetUtilisation: cfg.targetUtilisation,
  minimumInstances: cfg.minimumInstances,
  scaleUpDelayHours: cfg.scaleUpDelayHours,
  monthHours: cfg.monthHours,
  rateCard: cfg.rateCard
};
