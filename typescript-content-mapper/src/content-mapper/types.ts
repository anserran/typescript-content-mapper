import type { SpanMapSegment } from "typescript/ast";
import type { CompilerOptions } from "typescript/sync";

export interface ContentMapper {
  /**
   * Invoked when the mapper is initialized.
   */
  initialize(params: InitializeParams): Promise<InitializeResult> | InitializeResult;

  /**
   * Invoked the first time TypeScript needs to transform a file in a project.
   */
  openProject(params: OpenProjectParams): Promise<OpenProjectResult> | OpenProjectResult;

  /**
   * Invoked when TypeScript needs to transform a file affected by the content mapper.
   */
  transform(params: TransformParams): Promise<TransformResult> | TransformResult;

  /**
   * Invoked when the content mapper can let go of information stored about a project, which typically happens when
   * either the TypeScript project or the content mapper changed their configuration.
   */
  closeProject(params: CloseProjectParams): Promise<CloseProjectResult> | CloseProjectResult;
}

/* Copied from https://github.com/microsoft/TypeScript/blob/main/docs/content_mappers/impl_content_mappers.md */

/** Parameters for the initialize request. */
export interface InitializeParams {
  /** BCP 47 locale for mapper-authored diagnostic messages, when configured. */
  locale?: string;
  /** Coordinate spaces accepted by the host. */
  positionEncodings: PositionEncoding[];
}

/** Coordinate space for mappings and diagnostics: UTF-8 byte offsets or UTF-16 code unit offsets. */
export type PositionEncoding = "utf-8" | "utf-16";

/** Response to the initialize request. */
export interface InitializeResult {
  positionEncoding: PositionEncoding;
  /**
   * Prefix for mapper-authored diagnostic codes. It must not be whitespace-only or, ignoring case, typescript, tsc,
   * or a native source extension without its leading dot.
   */
  diagnosticSource: string;
}

/** Parameters for the openProject request. */
export interface OpenProjectParams {
  /** Absolute project configuration file name, or an empty string when there is none. */
  configFileName: string;
  /** Opaque, process-local project handle assigned by the host. */
  projectHandle: string;
  /** Mapper entry's options from the project's contentMappers configuration. */
  options?: Record<string, unknown>;
  /** Project's effective compiler options, serialized by the host. */
  compilerOptions: CompilerOptions;
}

/**
 * Response to an openProject request. Only mappers declaring dynamicConfig may return a non-empty configIdentity or
 * watchedFiles.
 */
export interface OpenProjectResult {
  /**
   * Stable fingerprint of all dynamic configuration affecting transforms. It must be non-empty for dynamicConfig
   * mappers; otherwise it must be empty or omitted.
   */
  configIdentity?: string;
  /** Absolute file names whose changes may alter configIdentity or transform output. */
  watchedFiles?: string[];
  /** Diagnostics reporting invalid mapper options. */
  optionDiagnostics?: OptionDiagnosticResult[];
}

export interface OptionDiagnosticResult {
  /** Property names and array indices relative to the mapper entry's options object. */
  path: (string | number)[];
  messageText: string;
  code: number;
}

/** Parameters for the transform request. */
export interface TransformParams {
  /** Absolute name of the content-mapped source file. */
  fileName: string;
  /** Original source text. */
  content: string;
  /** Handle for the project configuration opened for this transform. */
  projectHandle: string;
}

/** Canonical output for one input file, with optional mapper diagnostics and supplemental compiler inputs. */
export interface TransformResult extends MappedOutput {
  /** Mapper-authored errors in original-source coordinates. */
  diagnostics?: Diagnostic[];
  /** Additional unnamed compiler inputs associated with this source file. */
  supplemental?: SupplementalOutput[];
}

/** Virtual source text and its mapping to the original input. */
export interface MappedOutput {
  /** Virtual source text. */
  text: string;
  /** Extension determining the virtual source file's syntax. */
  extension: ".js" | ".jsx" | ".mjs" | ".cjs" | ".ts" | ".tsx" | ".mts" | ".cts" | ".json";
  /**
   * Span map tuples in the selected position encoding. Absent, null, or empty mappings describe fully synthesized
   * output.
   */
  mappings?: SpanMapSegment[] | null;
  diagnosticDirectives?: DiagnosticDirectives;
}

export type SupplementalOutput = MappedOutput;

/** Shared unused-expect diagnostics and compact diagnostic directive tuples. */
export interface DiagnosticDirectives {
  unusedExpectDirectiveDiagnostics: UnusedExpectDirectiveDiagnostic[];
  /** Directives with non-overlapping virtual ranges. */
  directives: MappedDiagnosticDirective[];
}

/** Diagnostic directive policy: 0 ignores diagnostics; 1 expects a diagnostic. */
export type DiagnosticDirectivePolicy = 0 | 1;

/** Diagnostic reported when an expect directive suppresses no diagnostic. */
export interface UnusedExpectDirectiveDiagnostic {
  code: number;
  messageText: string;
}

/**
 * [originalStart, originalLength, virtualStart, virtualEnd, policy, unusedExpectDirectiveIndex?]. Expect directives
 * require a valid original range. An omitted index selects the only shared unused-expect diagnostic and requires
 * exactly one such diagnostic.
 */
export type MappedDiagnosticDirective = [
  /** Original start offset. It is ignored for ignore directives if the original range is invalid. */
  originalStart: number,
  /** Original span length. It is ignored for ignore directives if the original range is invalid. */
  originalLength: number,
  /** Inclusive virtual start offset. */
  virtualStart: number,
  /** Exclusive virtual end offset, which must not precede the start. */
  virtualEnd: number,
  /** Diagnostic directive policy: 0 ignores diagnostics; 1 expects a diagnostic. */
  policy: DiagnosticDirectivePolicy,
  /** Index into unusedExpectDirectiveDiagnostics, used by expect directives. */
  unusedExpectDirectiveIndex?: number,
];

/** Mapper-authored error in original-source coordinates using the selected position encoding. */
export interface Diagnostic {
  messageText: string;
  start: number;
  length: number;
  code: number;
}

/** Parameters for the closeProject request. */
export interface CloseProjectParams {
  projectHandle: string;
}

export type CloseProjectResult = null;
