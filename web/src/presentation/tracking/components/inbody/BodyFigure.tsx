import {
  InbodyAnalysis,
  InbodyLevel,
  InbodySegments,
} from "@/core/tracking/interfaces/inbody.interface";

const HEAD =
  "M100 8C88 8 82 17 83 30C84 43 91 54 100 54C109 54 116 43 117 30C118 17 112 8 100 8Z";

// Only the left half is drawn. The right one is its mirror image.
const SHAPES = {
  trunk:
    "M100.5 50H91C91.5 60 90 67 84 71C76 75 66 76 60 81C64 92 69 104 71 118C73 134 76 146 76 158C75 172 69 184 67 200C74 212 90 222 100.5 225Z",
  arm: "M61 80C50 82 43 91 42 104C41 120 38 134 34 148C29 164 25 182 23 200C21 208 18 216 19 224C20 231 24 235 28 233C32 230 34 220 35 208C40 190 47 172 51 154C56 140 61 128 64 112C67 100 66 88 61 80Z",
  leg: "M66.5 203C62 222 61 246 64 268C66 284 69 296 70 308C66 324 65 342 69 360C72 376 75 390 75 404C73 412 66 418 62 424C62 429 68 430 76 429C84 428 89 424 89 416C88 398 91 378 92 358C94 340 92 326 91 312C94 290 98 262 99 228C88 224 74 215 66.5 203Z",
};
type Part = keyof typeof SHAPES;

const MUSCLES: Record<Part, string> = {
  trunk: [
    "M90 68C86 73 79 76 71 78.5C80 80 90 81 98.5 83V68Z",
    "M98.5 87C88 83 75 81 65 82C66 93 69 104 74 111C82 117 92 116 98.5 111Z",
    "M98.5 117C94 118 90 119 86.5 119C86 124 86 129 86 133H98.5Z",
    "M86 136H98.5V150H86.5Z",
    "M86.5 153H98.5V168H87Z",
    "M87 171H98.5V214C93 206 88 190 87 171Z",
    "M75 116C77 118 80 119 83.5 119.5C83 124 83 128 83 131L76.5 126Z",
    "M76.8 130L83 135V147L78.5 143Z",
    "M78.8 147L83.3 151L84 165L78.5 160Z",
    "M78 164L84 169C84.5 182 87 194 91 204C83 200 76 194 71 187C73 179 77 172 78 164Z",
  ].join(""),
  arm: [
    "M60 83C51 85 45.5 93 45 105C50 104 57 100 62.5 95C63 91 62 87 60 83Z",
    "M45 109C44 121 42 132 39.5 142C43 146 48 146 51 142C56 131 60 119 62.5 105C62.5 101 62 100 62 99C57 104 51 107.5 45 109Z",
    "M37.5 148C32.5 162 29 180 27 197C29 198 31 198 32 198C36 180 40 165 42.5 150C41 150 39 149 37.5 148Z",
    "M45 150.5C43 166 39 182 35 198C41 183 46 168 49.5 149C48 150 46.5 150.5 45 150.5Z",
  ].join(""),
  leg: [
    "M69 212C65 230 64.5 250 67 268C68.5 280 71 290 73 297C75 292 76 286 76 278C77 256 76 232 72 215Z",
    "M75 217C79 234 80 256 79 280C79 288 78 294 77 299C80 301 83 300 84.5 297C88 274 88 246 82 222Z",
    "M85.5 224C91 244 91.5 268 88.5 292C92 276 95.5 254 96.5 231C93 229 89 227 85.5 224Z",
    "M71 314C67.5 328 67.5 344 71 358C73 366 75 374 77 381C79 362 79 336 77 315C75 316 73 316 71 314Z",
    "M80 316C82 338 82 362 80 384C84 376 88 366 89.5 354C91 340 90.5 327 88.5 314C86 317 83 318 80 316Z",
  ].join(""),
};

const EMPTY_COLOR = "var(--inbody-empty)";

export const levelColor = (
  analysis: InbodyAnalysis,
  level: InbodyLevel | null,
) => (level ? `var(--inbody-${analysis}-${level})` : EMPTY_COLOR);

interface Props {
  analysis: InbodyAnalysis;
  levels: Record<keyof InbodySegments, InbodyLevel | null>;
}

/**
 * The body with each zone in the color of its level. An InBody measures whole
 * zones, so every muscle of a zone has the same color. Decorative: whoever
 * renders it must also write the values.
 */
const BodyFigure = ({ analysis, levels }: Props) => {
  const renderPart = (part: Part, level: InbodyLevel | null) => {
    const color = levelColor(analysis, level);
    const isLean = analysis === "lean";
    return (
      <>
        <path
          d={SHAPES[part]}
          fill={isLean ? EMPTY_COLOR : color}
          // The gap between zones. The trunk is a single one: no line across it.
          stroke={part === "trunk" ? "none" : "var(--color-surface)"}
          strokeWidth={2.5}
        />
        {isLean && <path d={MUSCLES[part]} fill={color} />}
      </>
    );
  };

  return (
    <svg viewBox="14 4 172 430" aria-hidden="true">
      <path d={HEAD} fill={EMPTY_COLOR} />
      <g>
        {renderPart("trunk", levels.trunk)}
        {renderPart("arm", levels.leftArm)}
        {renderPart("leg", levels.leftLeg)}
      </g>
      <g transform="translate(200 0) scale(-1 1)">
        {renderPart("trunk", levels.trunk)}
        {renderPart("arm", levels.rightArm)}
        {renderPart("leg", levels.rightLeg)}
      </g>
    </svg>
  );
};

export default BodyFigure;
