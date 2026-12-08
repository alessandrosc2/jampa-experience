import {
  Utensils,
  GlassWater,
  Compass,
  Palette,
  Landmark,
  ShoppingBag,
  Soup,
  Coffee,
  Umbrella,
  Briefcase,
  Tag,
} from "lucide-react";

const iconMap = {
  Utensils,
  GlassWater,
  Compass,
  Palette,
  Landmark,
  ShoppingBag,
  Soup,
  Coffee,
  Umbrella,
  Briefcase,
};

export function CategoryIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string | null;
  className?: string;
}) {
  const IconComponent =
    (name && iconMap[name as keyof typeof iconMap]) || Tag;
  return <IconComponent className={className} />;
}
