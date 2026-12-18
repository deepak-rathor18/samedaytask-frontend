const palette = ["#3157D5", "#167C80", "#A46A2A", "#365D83", "#466B55", "#7B5842"];

export function billerColor(productCode) {
  const value = String(productCode || "");
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = ((hash << 5) - hash + value.charCodeAt(index)) | 0;
  }
  return palette[Math.abs(hash) % palette.length];
}
