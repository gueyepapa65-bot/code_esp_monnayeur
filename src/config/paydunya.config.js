exports.createPayment = async ({ amount, phone }) => {
  return {
    url: "https://paydunya-payment-link",
    transactionId: "TX123"
  };
};