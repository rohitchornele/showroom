import { pieces } from "./collection";
export const details = {
  tee: [
    1490,
    "Relaxed crew neck with short sleeves and a double-stitched hem.",
  ],
  polo: [2190, "Folded collar, three-button placket and contrast cuffs."],
  jacket: [
    3990,
    "Zip front, stand collar and angled pockets with ribbed trim.",
  ],
} as const;
export const sizes = ["S", "M", "L", "XL", "XXL"];
export const money = (n: number) => "₹" + n.toLocaleString("en-IN");
export const price = (i: number) => details[pieces[i].style][0];
export const productPath = (i: number) =>
  "/shop/" + pieces[i].shade.toLowerCase();
