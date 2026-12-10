/**
 * Public entry point.
 *
 * Everything a consumer needs comes from here; nothing should reach into
 * src/ internals. Consumers import "qrsmith", which `exports` resolves to
 * this file.
 */
export { buildPayload } from "./lint.ts";
export { alphanumericVariant } from "./payload/url.ts";
export { analyseLogoCoverage, encodePlan } from "./encode.ts";
export { rasterise } from "./raster.ts";
export type { RasterOptions, RgbaImage } from "./raster.ts";
export type { EncodeOptions, EncodedResult } from "./encode.ts";
export {
  ECC_LABELS,
  ECC_NOMINAL_FRACTION,
  computeEccBudget,
  dataModuleCount,
} from "./ecc.ts";
export type { EccBudget } from "./ecc.ts";
export {
  PRINT_PROCESS_LABELS,
  QUIET_ZONE_MODULES,
  minWidthForDistance,
  minimumWidthMm,
  moduleCountForVersion,
  moduleFloor,
  resolveGeometry,
} from "./geometry.ts";
export type { WidthFloor, WidthFloorReason } from "./geometry.ts";

export type {
  BuiltPayload,
  Diagnostic,
  EccLevel,
  Geometry,
  Payload,
  PayloadKind,
  PhysicalContext,
  PrintProcess,
  QrPlan,
  Severity,
  StressPass,
  StressResult,
  VCardFields,
  Verdict,
  VerdictState,
  WifiSecurity,
} from "./types.ts";
