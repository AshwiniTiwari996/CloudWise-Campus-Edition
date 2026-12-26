export type Workload = {
  name: string; users: number; traffic: number[]; storageGb: number; dataOutGb: number;
  needsOsControl: boolean; dataMustStayOnCampus: boolean;
};
export type CostLine = { compute: number; storage: number; transfer: number; total: number };
export type Estimate = {
  recommendation: { serviceModel: string; deploymentModel: string; reasons: string[] };
  costs: { onDemandIaas: CostLine; reservedIaas: CostLine; paas: CostLine; saas: CostLine; onPremise: CostLine };
  elasticity: { rows: {hour:number;requests:number;needed:number;available:number;fixedPeak:number;breach:boolean}[]; peakInstances:number; wastePercent:number; moneySaved:number; breachHours:number[]; elasticComputeCost:number; fixedComputeCost:number };
  bonus: {
    baseInstances: number;
    mixedReservedCompute: number;
    mixedOnDemandCompute: number;
    mixedPlanCompute: number;
    breakEvenMonth: number | null;
  };
};
