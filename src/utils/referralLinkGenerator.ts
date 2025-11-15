export const referralLinkGenerator = (userId: string): string => {
  // In a real application, this would involve a more robust unique ID generation
  // and potentially a backend call to store the link and associate it with the user.
  // For now, we'll simulate a unique link.
  const uniqueId = Math.random().toString(36).substring(2, 10);
  return `${window.location.origin}/register?ref=${userId}-${uniqueId}`;
};