export type HomeCategory =
  | "Mais pedidos"
  | "Burgers"
  | "Pizzas"
  | "Combos"
  | "Bebidas"

export type MenuCategory = "Todos" | "Burgers" | "Pizzas" | "Combos" | "Bebidas"

export type ProductCategory = "Burgers" | "Pizzas" | "Combos" | "Bebidas"

export type ProductStatus = "Ativo no cardápio" | "Oculto na vitrine"

export type DemoProduct = {
  id: string
  name: string
  description: string
  price: number
  image: string
  badge: string
  category: ProductCategory
  featured: boolean
  status: ProductStatus
  sales: number
  whatsappText?: string
}

export const demoProductsSeed: DemoProduct[] = [
  {
    id: "burger-supreme",
    name: "Burger Supreme",
    description: "Smash duplo, cheddar cremoso, bacon crocante e molho especial",
    price: 29.9,
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=1400&auto=format&fit=crop",
    badge: "Mais pedido",
    category: "Burgers",
    featured: true,
    status: "Ativo no cardápio",
    sales: 184,
    whatsappText: "Olá! Quero pedir o Burger Supreme.",
  },
  {
    id: "cheeseburger-classic",
    name: "Cheeseburger Classic",
    description: "Pão brioche, burger suculento, queijo derretido e molho da casa",
    price: 24.9,
    image:
      "https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=1400&auto=format&fit=crop",
    badge: "Favorito",
    category: "Burgers",
    featured: false,
    status: "Ativo no cardápio",
    sales: 126,
    whatsappText: "Olá! Quero pedir o Cheeseburger Classic.",
  },
  {
    id: "burger-bacon-fire",
    name: "Burger Bacon Fire",
    description: "Hambúrguer artesanal, bacon crocante, cebola crispy e cheddar",
    price: 31.9,
    image:
      "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?q=80&w=1400&auto=format&fit=crop",
    badge: "Especial",
    category: "Burgers",
    featured: false,
    status: "Ativo no cardápio",
    sales: 97,
    whatsappText: "Olá! Quero pedir o Burger Bacon Fire.",
  },
  {
    id: "pizza-premium",
    name: "Pizza Premium",
    description: "Massa artesanal, borda dourada e cobertura generosa",
    price: 58.9,
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=1400&auto=format&fit=crop",
    badge: "Destaque da casa",
    category: "Pizzas",
    featured: true,
    status: "Ativo no cardápio",
    sales: 143,
    whatsappText: "Olá! Quero pedir a Pizza Premium.",
  },
  {
    id: "pizza-calabresa",
    name: "Pizza Calabresa",
    description: "Molho artesanal, calabresa fatiada, cebola roxa e mussarela",
    price: 49.9,
    image:
      "https://images.unsplash.com/photo-1628840042765-356cda07504e?q=80&w=1400&auto=format&fit=crop",
    badge: "Clássica",
    category: "Pizzas",
    featured: false,
    status: "Ativo no cardápio",
    sales: 119,
    whatsappText: "Olá! Quero pedir a Pizza Calabresa.",
  },
  {
    id: "pizza-frango",
    name: "Pizza Frango com Catupiry",
    description: "Frango temperado, muito catupiry e massa leve",
    price: 54.9,
    image:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=1400&auto=format&fit=crop",
    badge: "Campeã",
    category: "Pizzas",
    featured: false,
    status: "Ativo no cardápio",
    sales: 88,
    whatsappText: "Olá! Quero pedir a Pizza Frango com Catupiry.",
  },
  {
    id: "combo-casa",
    name: "Combo da Casa",
    description: "Burger especial, fritas crocantes e bebida gelada",
    price: 37.9,
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1400&auto=format&fit=crop",
    badge: "Combo campeão",
    category: "Combos",
    featured: true,
    status: "Ativo no cardápio",
    sales: 154,
    whatsappText: "Olá! Quero pedir o Combo da Casa.",
  },
  {
    id: "combo-familia",
    name: "Combo Família",
    description: "2 burgers, fritas grandes e 2 bebidas geladas",
    price: 69.9,
    image:
      "https://images.unsplash.com/photo-1550317138-10000687a72b?q=80&w=1400&auto=format&fit=crop",
    badge: "Mais vendido",
    category: "Combos",
    featured: false,
    status: "Ativo no cardápio",
    sales: 93,
    whatsappText: "Olá! Quero pedir o Combo Família.",
  },
  {
    id: "combo-pizza-refri",
    name: "Combo Pizza + Refri",
    description: "Pizza grande + refrigerante 2L para compartilhar",
    price: 64.9,
    image:
      "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?q=80&w=1400&auto=format&fit=crop",
    badge: "Oferta",
    category: "Combos",
    featured: false,
    status: "Ativo no cardápio",
    sales: 74,
    whatsappText: "Olá! Quero pedir o Combo Pizza + Refri.",
  },
  {
    id: "refrigerante-lata",
    name: "Refrigerante Lata",
    description: "Coca-Cola, Guaraná ou Sprite bem gelado",
    price: 6.9,
    image:
      "https://images.unsplash.com/photo-1581006852262-e4307cf6283a?q=80&w=1400&auto=format&fit=crop",
    badge: "Gelado",
    category: "Bebidas",
    featured: false,
    status: "Ativo no cardápio",
    sales: 202,
    whatsappText: "Olá! Quero pedir um Refrigerante Lata.",
  },
  {
    id: "suco-natural",
    name: "Suco Natural",
    description: "Laranja, limão ou maracujá feito na hora",
    price: 8.9,
    image:
      "https://images.unsplash.com/photo-1613478223719-2ab802602423?q=80&w=1400&auto=format&fit=crop",
    badge: "Natural",
    category: "Bebidas",
    featured: false,
    status: "Ativo no cardápio",
    sales: 64,
    whatsappText: "Olá! Quero pedir um Suco Natural.",
  },
  {
    id: "milk-shake",
    name: "Milk Shake",
    description: "Chocolate, morango ou baunilha cremoso",
    price: 14.9,
    image:
      "https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=1400&auto=format&fit=crop",
    badge: "Doce favorito",
    category: "Bebidas",
    featured: false,
    status: "Oculto na vitrine",
    sales: 41,
    whatsappText: "Olá! Quero pedir um Milk Shake.",
  },
]