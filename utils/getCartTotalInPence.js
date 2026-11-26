/* Cart total in pence, because Stripe needs whole numbers;
used for payment and to check the cart after payment; */

const getCartTotalInPence = (items) => {
  let total = 0;

  items.forEach((item) => {
    const priceInPence = Math.round(Number(item.price) * 100);
    total += priceInPence * item.quantity;
  });

  return total;
};

module.exports = getCartTotalInPence;
