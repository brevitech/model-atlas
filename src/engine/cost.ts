// Indicative total-cost-of-ownership calculator. Every input is an editable assumption.
export interface CostInputs {
  unitPrice: number // per configuration unit, display currency
  units: number // number of configurations (e.g. GPUs / systems)
  extraSystemCost: number // chassis, CPU, RAM, storage, networking
  powerWPerUnit: number
  basePowerW: number // host / platform power not included in unit power
  utilisation: number // 0–1 average load while running
  hoursPerDay: number
  tariffPerKWh: number
  maintenancePctPerYear: number // of acquisition cost
  cloudRatePerUnitHour?: number
  months: number
}

export interface CostResult {
  acquisition: number
  kWhPerMonth: number
  electricityPerMonth: number
  maintenancePerMonth: number
  opexPerMonth: number
  tco: number
  cloudPerMonth?: number
  cloudTotal?: number
  breakEvenMonths?: number
}

const DAYS_PER_MONTH = 30.4375

export function calculateCost(i: CostInputs): CostResult {
  const acquisition = i.unitPrice * i.units + i.extraSystemCost
  const watts = (i.powerWPerUnit * i.units + i.basePowerW) * i.utilisation
  const kWhPerMonth = (watts / 1000) * i.hoursPerDay * DAYS_PER_MONTH
  const electricityPerMonth = kWhPerMonth * i.tariffPerKWh
  const maintenancePerMonth = (acquisition * i.maintenancePctPerYear) / 100 / 12
  const opexPerMonth = electricityPerMonth + maintenancePerMonth
  const tco = acquisition + opexPerMonth * i.months
  let cloudPerMonth: number | undefined
  let cloudTotal: number | undefined
  let breakEvenMonths: number | undefined
  if (i.cloudRatePerUnitHour !== undefined) {
    cloudPerMonth = i.cloudRatePerUnitHour * i.units * i.hoursPerDay * DAYS_PER_MONTH
    cloudTotal = cloudPerMonth * i.months
    const saving = cloudPerMonth - opexPerMonth
    breakEvenMonths = saving > 0 ? acquisition / saving : undefined
  }
  return { acquisition, kWhPerMonth, electricityPerMonth, maintenancePerMonth, opexPerMonth, tco, cloudPerMonth, cloudTotal, breakEvenMonths }
}
