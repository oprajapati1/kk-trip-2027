import { createElement } from 'react'

// One outline icon per stop type, shared by stop cards, the map sheet and the overview.
import {
  IconPlaneArrival, IconPlaneDeparture, IconBed, IconSparkles, IconToolsKitchen2, IconCoffee,
  IconShoppingBag, IconFlower, IconBuildingPavilion, IconMountain, IconGlassCocktail, IconTrain,
  IconUmbrella, IconMapPin,
} from '@tabler/icons-react'

export const TYPE_ICON = {
  arrival: IconPlaneArrival, departure: IconPlaneDeparture, accommodation: IconBed,
  activity: IconSparkles, food: IconToolsKitchen2, cafe: IconCoffee, shopping: IconShoppingBag,
  beauty: IconFlower, temple: IconBuildingPavilion, nature: IconMountain, party: IconGlassCocktail,
  transport: IconTrain, rain: IconUmbrella,
}

export function iconFor(type) {
  return TYPE_ICON[type] || IconMapPin
}

// <TypeIcon type="temple" size={18} /> — the stop type's icon as an element.
export function TypeIcon({ type, ...props }) {
  return createElement(iconFor(type), props)
}
