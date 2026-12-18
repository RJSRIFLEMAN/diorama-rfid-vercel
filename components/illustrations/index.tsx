import type { HouseId } from "@/lib/house-data";
import Honai from "./Honai";
import Joglo from "./Joglo";
import RumahBali from "./RumahBali";
import RumahBolon from "./RumahBolon";
import RumahKebaya from "./RumahKebaya";
import RumohAceh from "./RumohAceh";
import type { IllustrationProps } from "./shared";

export { Honai, Joglo, RumahBali, RumahBolon, RumahKebaya, RumohAceh };
export type { IllustrationProps } from "./shared";

/** Memilih ilustrasi berdasarkan id rumah adat. */
export function HouseIllustration({ houseId, ...props }: IllustrationProps & { houseId: HouseId }) {
  switch (houseId) {
    case "jateng":
      return <Joglo {...props} />;
    case "jakarta":
      return <RumahKebaya {...props} />;
    case "bali":
      return <RumahBali {...props} />;
    case "batak":
      return <RumahBolon {...props} />;
    case "papua":
      return <Honai {...props} />;
    case "aceh":
      return <RumohAceh {...props} />;
  }
}
