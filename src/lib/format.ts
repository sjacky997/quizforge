export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export function resultHeadline(score: number): string {
  if (score >= 90) return '幾乎可以上場了';
  if (score >= 75) return '底子不錯，補洞即可';
  if (score >= 60) return '及格邊緣，建議重刷';
  return '需要再念一輪';
}
