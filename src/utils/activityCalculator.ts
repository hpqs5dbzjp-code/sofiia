export const activityCalculator = (userActions: number, totalPossibleActions: number): number => {
  if (totalPossibleActions === 0) return 0;
  const percentage = (userActions / totalPossibleActions) * 100;
  return Math.min(100, Math.max(0, Math.round(percentage))); // Ensure it's between 0 and 100
};