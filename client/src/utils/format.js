export const formatPrice = (price) => {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
    Number(price)
  );
};

export const formatCategoryName = (name) => {
  const words = name.replace(/-/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleString("en-GB");
};

export const formatStatus = (status) => {
  return status.charAt(0).toUpperCase() + status.slice(1);
};
