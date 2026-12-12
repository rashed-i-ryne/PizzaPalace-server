import "dotenv/config";
import { connectDB } from "./src/config/db.js";

const IMG = {
  margherita: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&q=80",
  pepperoni: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800&q=80",
  meat: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80",
  veggie: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=800&q=80",
  specialty: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80",
};

const SAMPLE_PIZZAS = [
  // Classic (6)
  { name: "Margherita Classica", category: "Classic", price: 12.99, size: 'Medium (12")', image: IMG.margherita, toppings: ["San Marzano Tomato", "Fresh Mozzarella", "Sweet Basil", "Olive Oil"], description: "Wood-fired Neapolitan crust topped with crushed San Marzano tomatoes, fior di latte mozzarella, and fresh basil." },
  { name: "Double Cheese Marinara", category: "Classic", price: 13.49, size: 'Medium (12")', image: IMG.margherita, toppings: ["Mozzarella", "Aged Provolone", "Oregano", "Garlic"], description: "Rich house marinara layered with stretchy whole-milk mozzarella and sharp aged provolone." },
  { name: "New York Fold", category: "Classic", price: 14.25, size: 'Large (14")', image: IMG.pepperoni, toppings: ["Whole-Milk Mozzarella", "Crushed Tomato", "Pecorino Romano"], description: "Thin, foldable hand-tossed slice baked crisp with tangy tomato sauce and grated pecorino." },
  { name: "Quattro Formaggi", category: "Classic", price: 15.50, size: 'Medium (12")', image: IMG.margherita, toppings: ["Mozzarella", "Gorgonzola", "Fontina", "Parmigiano"], description: "A velvety four-cheese blend melted over an artisanal sourdough base with cracked black pepper." },
  { name: "Garlic & Herb Bianca", category: "Classic", price: 13.99, size: 'Medium (12")', image: IMG.specialty, toppings: ["Roasted Garlic Cream", "Ricotta", "Mozzarella", "Rosemary"], description: "White pizza brushed with roasted garlic olive oil, whipped ricotta dollops, and fresh rosemary." },
  { name: "Neapolitan Napoli", category: "Classic", price: 14.75, size: 'Medium (12")', image: IMG.margherita, toppings: ["Tomato Sauce", "Mozzarella", "Capers", "Black Olives"], description: "Traditional southern Italian recipe finished with briny capers, Gaeta olives, and oregano." },

  // Meat Lovers (6)
  { name: "Crispy Cup Pepperoni", category: "Meat Lovers", price: 15.99, size: 'Medium (12")', image: IMG.pepperoni, toppings: ["Cup-and-Char Pepperoni", "Mozzarella", "Hot Honey"], description: "Loaded edge-to-edge with natural-casing pepperoni cups that crisp in the oven, finished with chili honey." },
  { name: "Smoky BBQ Chicken", category: "Meat Lovers", price: 16.49, size: 'Medium (12")', image: IMG.meat, toppings: ["Grilled Chicken", "Hickory BBQ Sauce", "Red Onion", "Cilantro"], description: "Char-grilled chicken breast tossed in smoky hickory barbecue sauce with shaved red onions." },
  { name: "The Butcher's Feast", category: "Meat Lovers", price: 18.99, size: 'Large (14")', image: IMG.meat, toppings: ["Pepperoni", "Italian Sausage", "Smoked Bacon", "Beef Meatballs"], description: "Hearty combination of spicy pepperoni, fennel sausage, applewood bacon, and house meatballs." },
  { name: "Spicy Diavola Salami", category: "Meat Lovers", price: 16.75, size: 'Medium (12")', image: IMG.pepperoni, toppings: ["Calabrese Salami", "Calabrian Chili", "Mozzarella", "Basil"], description: "Fiery Calabrese salami paired with crushed Calabrian chilies and creamy mozzarella." },
  { name: "Tuscan Sausage & Pepper", category: "Meat Lovers", price: 16.25, size: 'Medium (12")', image: IMG.meat, toppings: ["Sweet Italian Sausage", "Roasted Bell Peppers", "Onions"], description: "Crumbled fennel sausage roasted alongside caramelized onions and sweet red peppers." },
  { name: "Buffalo Ranch Chicken", category: "Meat Lovers", price: 16.99, size: 'Large (14")', image: IMG.meat, toppings: ["Buffalo Chicken", "Cheddar", "Mozzarella", "Herb Ranch Drizzle"], description: "Tangy buffalo-glazed chicken baked under cheddar and mozzarella with a cool ranch swirl." },

  // Veggie (6)
  { name: "Garden Harvest Supreme", category: "Veggie", price: 14.49, size: 'Medium (12")', image: IMG.veggie, toppings: ["Bell Peppers", "Cremini Mushrooms", "Red Onion", "Black Olives"], description: "Crisp seasonal vegetables roasted at high heat over herb tomato sauce and mozzarella." },
  { name: "Truffle Wild Mushroom", category: "Veggie", price: 16.99, size: 'Medium (12")', image: IMG.veggie, toppings: ["Portobello", "Shiitake", "Thyme", "White Truffle Oil"], description: "Earthy roasted wild mushrooms, fresh thyme leaves, and a fragrant drizzle of white truffle oil." },
  { name: "Mediterranean Olive & Feta", category: "Veggie", price: 15.25, size: 'Medium (12")', image: IMG.veggie, toppings: ["Kalamata Olives", "Sheep's Milk Feta", "Sun-Dried Tomatoes", "Spinach"], description: "Salty feta cheese, sun-dried tomatoes, baby spinach, and Kalamata olives on a crisp crust." },
  { name: "Spinach & Artichoke Heart", category: "Veggie", price: 15.49, size: 'Medium (12")', image: IMG.veggie, toppings: ["Marinated Artichokes", "Baby Spinach", "Ricotta", "Garlic"], description: "Tender marinated artichoke hearts and wilted spinach folded into creamy garlic ricotta." },
  { name: "Pesto Genovese Verde", category: "Veggie", price: 14.99, size: 'Medium (12")', image: IMG.veggie, toppings: ["Basil Pesto", "Cherry Tomatoes", "Pine Nuts", "Mozzarella"], description: "Vibrant basil-pine nut pesto base topped with blistered cherry tomatoes and fresh mozzarella." },
  { name: "Charred Zucchini & Corn", category: "Veggie", price: 14.75, size: 'Medium (12")', image: IMG.veggie, toppings: ["Grilled Zucchini", "Sweet Corn", "Smoked Scamorza", "Basil"], description: "Flame-charred zucchini ribbons and sweet golden corn paired with lightly smoked scamorza." },

  // Specialty (6)
  { name: "Wood-Fired Truffle Burrata", category: "Specialty", price: 19.49, size: 'Medium (12")', image: IMG.specialty, toppings: ["Whole Burrata", "Arugula", "Balsamic Glaze", "Parmesan"], description: "Crowned after baking with a cold creamy burrata ball, peppery baby arugula, and aged balsamic." },
  { name: "Hawaiian Fire & Pineapple", category: "Specialty", price: 15.99, size: 'Medium (12")', image: IMG.specialty, toppings: ["Roasted Pineapple", "Smoked Turkey Ham", "Jalapeño", "Mozzarella"], description: "Caramelized pineapple chunks balanced with savory smoked ham and fresh jalapeño slices." },
  { name: "Peri-Peri Flame Grilled", category: "Specialty", price: 17.49, size: 'Large (14")', image: IMG.specialty, toppings: ["Peri-Peri Chicken", "Charred Onions", "Green Chili", "Garlic Aioli"], description: "Zesty peri-peri marinated chicken baked with charred onions and finished with roasted garlic aioli." },
  { name: "Caramelized Fig & Goat Cheese", category: "Specialty", price: 17.99, size: 'Medium (12")', image: IMG.specialty, toppings: ["Black Mission Figs", "Tangy Goat Cheese", "Arugula", "Honey"], description: "Sweet mission figs and creamy goat cheese contrasted with wild arugula and wildflower honey." },
  { name: "Tandoori Paneer Tikka", category: "Specialty", price: 16.99, size: 'Medium (12")', image: IMG.specialty, toppings: ["Spiced Paneer", "Red Capsicum", "Mint Chutney Drizzle", "Mozzarella"], description: "Char-roasted tandoori paneer cubes, crisp peppers, and mozzarella with a refreshing mint drizzle." },
  { name: "Philly Steak & Provolone", category: "Specialty", price: 18.49, size: 'Large (14")', image: IMG.specialty, toppings: ["Shaved Ribeye", "Caramelized Onions", "Green Peppers", "Provolone"], description: "Tender shaved steak, sweet onions, and bell peppers baked under melted provolone." },
];

const runSeed = async () => {
  const { db } = await connectDB();
  const existingCount = await db.collection("pizzas").countDocuments();

  if (existingCount > 0) {
    console.log(`Database already has ${existingCount} pizzas. Skipping duplicate seed.`);
    process.exit(0);
  }

  const docs = SAMPLE_PIZZAS.map((pizza) => ({
    ...pizza,
    creatorEmail: "admin@pizzapalace.com",
    createdAt: new Date(),
  }));

  const result = await db.collection("pizzas").insertMany(docs);
  console.log(`Inserted ${result.insertedCount} pizzas (6 per category).`);
  process.exit(0);
};

runSeed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});