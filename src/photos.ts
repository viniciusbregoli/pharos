/// <reference types="vite/client" />
import summit from "../assets/scenes/summit.webp";
import surf from "../assets/scenes/surf.webp";
import dunes from "../assets/scenes/dunes.webp";
import pines from "../assets/scenes/pines.webp";
import camp from "../assets/scenes/camp.webp";
import mug from "../assets/scenes/mug.webp";

const sources = { summit, surf, dunes, pines, camp, mug };
export type Photos = Partial<Record<keyof typeof sources, HTMLImageElement>>;

export function loadPhotos(redraw: () => void): Photos {
  const photos: Photos = {};
  for (const name of Object.keys(sources) as (keyof Photos)[]) {
    const image = new Image();
    image.onload = () => {
      photos[name] = image;
      // Paused previews and reduced-motion posters have no next frame scheduled.
      redraw();
    };
    image.src = sources[name];
  }
  return photos;
}
