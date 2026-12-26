import React from "react";
import {
  Beef,
  CakeSlice,
  Car,
  Fuel,
  Leaf,
  Pill,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Stethoscope,
  Store as StoreIcon,
  Utensils,
  Wrench
} from "lucide-react";
import { StoreProfileId } from "../utils/storeProfiles";

interface StoreProfileIconProps {
  profileId: StoreProfileId;
  className?: string;
}

export const StoreProfileIcon: React.FC<StoreProfileIconProps> = ({
  profileId,
  className = "w-4 h-4"
}) => {
  switch (profileId) {
    case "restaurants":
      return <Utensils className={className} />;
    case "supermarkets":
      return <ShoppingBag className={className} />;
    case "clothes":
      return <Shirt className={className} />;
    case "butcher":
      return <Beef className={className} />;
    case "vegetables":
      return <Leaf className={className} />;
    case "sweets":
      return <CakeSlice className={className} />;
    case "pharmacies":
      return <Pill className={className} />;
    case "fuel":
      return <Fuel className={className} />;
    case "doctors":
      return <Stethoscope className={className} />;
    case "crafts":
      return <Wrench className={className} />;
    case "drivers":
      return <Car className={className} />;
    case "electronics":
      return <Smartphone className={className} />;
    case "beauty":
      return <Sparkles className={className} />;
    default:
      return <StoreIcon className={className} />;
  }
};
