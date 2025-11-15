export const bonusCalculator = (baseBonusAmount: number, activityPercentage: number): number => {
  if (activityPercentage >= 100) {
    return baseBonusAmount;
  }
  return 0;
};