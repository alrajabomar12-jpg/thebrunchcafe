import { Badge } from "@/components/ui/badge";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

interface MenuItem {
  name: string;
  price: string;
  desc?: string;
}

interface MenuSection {
  title: string;
  note?: string;
  items: MenuItem[];
}

const menuSections: MenuSection[] = [
  {
    title: "OMELETTES",
    note: "Served with choice of hashbrowns, fruit, or toast.",
    items: [
      { name: "Veggie Omelette", price: "$14", desc: "Three eggs, spinach, tomato, red peppers, onions, avocado, & cheddar cheese." },
      { name: "Ham & Cheddar Omelette", price: "$12", desc: "Three eggs, ham, & cheddar cheese." },
      { name: "Brunch Omelette", price: "$14", desc: "Three eggs, bacon, ham, spinach, red peppers, onions, & cheddar cheese." },
      { name: "Bacon Omelette", price: "$12", desc: "Three eggs, tomato, bacon, & cheddar cheese." },
    ],
  },
  {
    title: "BURRITOS & PLATES",
    items: [
      { name: "Brunch Burrito", price: "$10", desc: "Three eggs, cheddar cheese, homemade hashbrown, pico de gallo, and choice of meat (bacon, sausage, or ham)." },
      { name: "Chorizo and Egg Burrito", price: "$10", desc: "Chorizo, eggs, cheddar cheese, and hashbrown. Served with choice of green salsa." },
      { name: "Breakfast Plate", price: "$16", desc: "Two eggs, choice of hashbrown or fruit, bread toast, and choice of meat (bacon, sausage, or ham)." },
      { name: "Homestyle Chilaquiles Plate", price: "$13", desc: "Crisp corn tortillas, onions, cream, cheese, and cilantro, with original homemade green salsa. Topped with your choice of two eggs and a side of avocado." },
    ],
  },
  {
    title: "PANCAKES, WAFFLES & FRENCH TOAST",
    items: [
      { name: "Brunch Pancakes", price: "$13", desc: "Two pancakes, two eggs, and choice of meat (bacon, sausage, or ham)." },
      { name: "Kid Pancakes", price: "$8", desc: "Three mini pancakes, one egg, and choice of meat (bacon or sausage)." },
      { name: "Strawberry Waffle", price: "$11", desc: "A golden waffle topped with fresh strawberries, blueberries, cheese blitz, and powdered sugar." },
      { name: "Chocolately Waffle", price: "$11", desc: "A golden waffle topped with chocolate chips, chocolate syrup, cheese blitz, and powdered sugar." },
      { name: "Strawberry French Toast Combo", price: "$15", desc: "Four triangles, two eggs, glazed strawberries, strawberry syrup, powdered sugar, & cheese blitz. Choice of meat (bacon, ham, or sausage)." },
      { name: "French Toast Platter", price: "$13", desc: "Four triangles, two eggs, powdered sugar, and choice of meat (bacon, sausage, or ham)." },
      { name: "Strawberry French Toast", price: "$11", desc: "Four triangles, glazed strawberries, strawberry syrup, powdered sugar, & cheese blitz." },
      { name: "Kids French Toast", price: "$8", desc: "Two triangles, one egg, and choice of meat (bacon or sausage)." },
    ],
  },
  {
    title: "SANDWICHES, BAGELS & PANINIS",
    note: "Paninis served on fresh ciabatta bread. Add combo with choice of fruit, salad, or fries + a medium fountain drink for +$5.00.",
    items: [
      { name: "Breakfast Sandwich", price: "$9", desc: "White bread, two eggs, lettuce, tomato, American cheese, and mayo dressing with choice of meat (bacon, sausage, or ham)." },
      { name: "Breakfast Bagel", price: "$9", desc: "Two eggs, American cheese, and mayo dressing with choice of meat (bacon, sausage, or ham)." },
      { name: "Brunch Panini", price: "$12", desc: "Chicken slices, pesto mayo, onions, red peppers, jalapeños, mozzarella cheese, & avocado." },
      { name: "Spicy Brunch Panini", price: "$11.50", desc: "Chicken slices, chipotle mayo sauce, jalapeños, onions, tomatoes, & mozzarella cheese." },
      { name: "Turkey Panini", price: "$11.50", desc: "Turkey, mayo dressing, tomato, onions, red peppers, & mozzarella cheese." },
      { name: "Mozzarella-Ham Panini", price: "$11.50", desc: "Ham, mayo dressing, onions, tomatoes, & mozzarella cheese." },
      { name: "Veggie Panin", price: "$11", desc: "Pesto mayo, zucchini, onions, tomato, red peppers, & mozzarella cheese (Add avocado +$1.50)." },
    ],
  },
  {
    title: "LUNCH MELTS, WRAPS & BURGERS",
    items: [
      { name: "Bacon Avocado Burger", price: "$8", desc: "Beef patty, bacon, American cheese, avocado, lettuce, tomato, onions, and chipotle mayo." },
      { name: "Bacon Avocado Burger Combo", price: "$13", desc: "Beef patty, bacon, American cheese, avocado, lettuce, tomato, onions, chipotle mayo. Includes choice of fries, fruit, mini green or caesar salad, and a fountain drink." },
      { name: "Grilled Ham & Cheese Melt", price: "$9", desc: "Ham & American cheese on sourdough bread." },
      { name: "Tuna Melt", price: "$9", desc: "Tuna, sliced tomatoes, & American cheese on sourdough bread." },
      { name: "Grilled Cheese", price: "$7", desc: "American cheese on sourdough bread." },
      { name: "Turkey Grilled Cheese", price: "$9", desc: "Turkey, American cheese, and mayo dressing on sourdough bread." },
      { name: "Cobb Wrap", price: "$10.50", desc: "Grilled chicken, avocado, lettuce, tomato, ranch dressing, cheddar cheese & bacon." },
      { name: "Caesar Wrap", price: "$9.50", desc: "Grilled chicken, mixed lettuce, parmesan cheese, croutons, & caesar dressing." },
      { name: "Veggie Wrap", price: "$9", desc: "Pesto sauce, zucchini, lettuce, tomato, onions, red peppers, and cheddar cheese." },
      { name: "Tuna Wrap", price: "$10", desc: "Tuna, tomato, cheddar cheese, mixed lettuce, and mayo dressing." },
    ],
  },
  {
    title: "SALADS & DINNER PLATES",
    items: [
      { name: "Tuna Salad", price: "$11", desc: "Tuna, mixed greens, tomatoes, cucumber, & cheddar cheese." },
      { name: "Cobb Salad", price: "$12", desc: "Grilled chicken, mixed greens, tomato, avocado, bacon, and cheddar cheese." },
      { name: "Caesar Salad", price: "$11", desc: "Grilled chicken, mixed greens, parmesan cheese, croutons, and Caesar salad dressing." },
      { name: "Southwestern Salad", price: "$11", desc: "Grilled chicken, mixed greens, tomato, avocado, cheddar cheese, and crispy tortilla chips." },
      { name: "Enchilada Plate", price: "$17", desc: "Choice of green, red, or mole poblano enchiladas filled with chicken, topped with sour cream and onions. Served with choice of two sides: country potatoes, rice, or beans." },
      { name: "Mexican Asada Nachos", price: "$16", desc: "Choice of carne asada or chicken, topped with beans, sour cream, cheddar cheese, pico de gallo, avocado, and green sauce, served over crispy tortilla chips." },
      { name: "Steak Plate", price: "$20", desc: "Steak or flat meat served with your choice of two sides: country potatoes, eggs, hashbrown, rice, or beans." },
      { name: "Green or Red Pozole", price: "$20", desc: "Green or red pozole with your choice of pork or chicken, topped with avocado, onions, and cabbage." },
    ],
  },
];

export default function FullMenu() {
  const sectionRef = useScrollReveal(0.05);

  return (
    <section id="menu" ref={sectionRef} className="jc-reveal bg-[#FAF9F6] py-28 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
        <div className="text-center mb-20">
          <span className="text-sm font-semibold tracking-[0.2em] text-[#8A6A2F] uppercase">Our Menu</span>
          <h2 className="mt-3 text-4xl sm:text-5xl font-black text-neutral-800 tracking-tight font-serif">SEASONAL BRUNCH & DINNER</h2>
          <div className="mx-auto mt-5 h-0.5 w-14 bg-[#8A6A2F]/60 rounded-full" />
        </div>

        <div className="grid gap-10 xl:grid-cols-2">
          {menuSections.map((section) => (
            <div key={section.title} className="rounded-3xl bg-white/80 ring-1 ring-black/5 p-6 sm:p-8 shadow-[0_10px_30px_rgba(0,0,0,0.04)]">
              <h3 className="text-2xl font-bold text-neutral-800 mb-2 tracking-tight">{section.title}</h3>
              {section.note && <p className="text-sm text-neutral-500 mb-6 leading-relaxed">{section.note}</p>}
              <div className="grid gap-6 md:grid-cols-2">
                {section.items.map((item) => (
                  <div key={item.name} className="flex justify-between gap-4 border-b border-neutral-100 pb-4 last:border-b-0 last:pb-0">
                    <div className="min-w-0">
                      <h4 className="font-bold text-neutral-800 text-sm leading-snug">{item.name}</h4>
                      {item.desc && <p className="mt-1 text-xs text-neutral-500 leading-relaxed">{item.desc}</p>}
                    </div>
                    <span className="text-sm font-bold text-[#8A6A2F] whitespace-nowrap">{item.price}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}