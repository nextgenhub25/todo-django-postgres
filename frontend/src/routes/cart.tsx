import { createFileRoute } from "@tanstack/react-router";
import { useCartStore } from "../../lib/store";
// import { useMutation } from "@tanstack/react-query";
// import toast from "react-hot-toast";

export const Route = createFileRoute("/cart")({
  component: RouteComponent,
});

// type OrderItem = {
//   product: number;
//   quantity: number;
// };

// const createOrder = async (items: OrderItem[]) => {
//   const token = localStorage.getItem("token");

//   const res = await fetch("http://127.0.0.1:8000/api/orders/", {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: `Bearer ${token}`,
//     },
//     body: JSON.stringify({
//       items,
//     }),
//   });

//   if (!res.ok) {
//     throw new Error("Failed to place order");
//   }

//   return res.json();
// };

function RouteComponent() {
  const cart = useCartStore((state) => state.cart);

  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const increaseQty = useCartStore((state) => state.increaseQty);
  const decreaseQty = useCartStore((state) => state.decreaseQty);
  const clearCart = useCartStore((state) => state.clearCart);

  const totalPrice = cart.reduce((acc, item) => {
    return acc + (item.price || 0) * (item.quantity || 1);
  }, 0);

  // const checkoutMutation = useMutation({
  //   mutationFn: () =>
  //     createOrder(
  //       cart.map((item) => ({
  //         product: Number(item.id),
  //         quantity: item.quantity,
  //       }))
  //     ),

  //   onSuccess: () => {
  //     toast.success("Order placed successfully");
  //     clearCart();
  //   },

  //   onError: (error: any) => {
  //     toast.error(error.message);
  //   },
  // });

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h2 className="text-3xl font-bold text-center mb-8">Shopping Cart</h2>

      {cart.length === 0 ? (
        <p className="text-center text-gray-500 text-lg">
          Your cart is empty
        </p>
      ) : (
        <>
          <div className="space-y-4">
            {cart.map((item) => (
              <div
                key={item.id}
                className="border rounded-lg p-4 flex flex-col md:flex-row justify-between items-center gap-4"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={`http://127.0.0.1:8000/${item.image}`}
                    alt={item.name}
                    className="w-20 h-20 object-cover rounded"
                  />

                  <div>
                    <h3 className="font-semibold text-lg">{item.name}</h3>

                    <p className="text-gray-600">
                      ${item.price} × {item.quantity}
                    </p>

                    <p className="font-bold">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => decreaseQty(item.id)}
                    className="px-3 py-1 bg-gray-200 rounded"
                  >
                    -
                  </button>

                  <span className="font-semibold">
                    {item.quantity}
                  </span>

                  <button
                    onClick={() => increaseQty(item.id)}
                    className="px-3 py-1 bg-gray-200 rounded"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={() => removeFromCart(item.id)}
                  className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="mt-8 border-t pt-6">
            <div className="flex justify-between items-center text-xl font-bold">
              <span>Total:</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>

            <div className="flex gap-4 mt-6">
              <button
                onClick={clearCart}
                className="bg-gray-500 text-white px-5 py-2 rounded hover:bg-gray-600"
              >
                Clear Cart
              </button>

              {/* <button
                onClick={() => checkoutMutation.mutate()}
                disabled={checkoutMutation.isPending}
                className="bg-green-600 text-white px-5 py-2 rounded hover:bg-green-700 disabled:opacity-50"
              >
                {checkoutMutation.isPending
                  ? "Processing..."
                  : "Checkout"}
              </button> */}
            </div>
          </div>
        </>
      )}
    </div>
  );
}