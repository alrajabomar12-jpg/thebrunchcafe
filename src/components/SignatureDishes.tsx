import { Card, CardContent } from "@/components/ui/card";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

const dishes = [
  { name: "Veggie Omelette", price: "$14" },
  { name: "Brunch Burrito", price: "$10" },
  { name: "Strawberry Waffle", price: "$11" },
  { name: "Brunch Panini", price: "$12" },
  { name: "Cobb Salad", price: "$12" },
];

export default function SignatureDishes() {
  const sectionRef = useScrollReveal(0.1);

  return (
    <section ref={sectionRef} className="jc-reveal bg-[#FAF9F6] py-28 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
        <div className="text-center mb-16">
          <span className="text-sm font-semibold tracking-[0.2em] text-[#8A6A2F] uppercase">Customer Favorites</span>
          <h2 className="mt-3 text-4xl sm:text-5xl font-black text-neutral-800 tracking-tight font-serif">SIGNATURE DISHES</h2>
        </div>

        <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-5 sm:overflow-visible">
          {dishes.map((dish) => (
            <Card key={dish.name} className="min-w-[200px] sm:min-w-0 snap-start border-0 shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.05] hover:shadow-[0_6px_20px_rgba(0,0,0,0.07)] hover:-translate-y-1 transition-all duration-300 rounded-2xl bg-white/90">
              <CardContent className="flex flex-col items-center justify-center p-8 text-center">
                <div className="size-16 rounded-2xl bg-[#F5F0E6] flex items-center justify-center mb-5"><span className="text-2xl">🍳</span></div>
                <h3 className="font-bold text-neutral-800 text-sm tracking-tight">{dish.name}</h3>
                <span className="mt-2 text-[#8A6A2F] font-bold text-lg">{dish.price}</span>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}