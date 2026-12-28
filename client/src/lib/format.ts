const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export const formatDate = (iso: string) =>
  dateFormat.format(new Date(`${iso}T00:00:00Z`));

export const hostname = (href: string) =>
  new URL(href).hostname.replace(/^www\./, "");
