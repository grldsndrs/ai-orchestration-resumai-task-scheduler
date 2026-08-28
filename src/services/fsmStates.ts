/**
 * FSM State Enum for the Request Requeue Pipeline.
 * Maps 1:1 to the states defined in Request_Requeue_FSM_Spec.md.
 *
 * Outer FSM (Distributor / Time Engine): S0, S1, S7, S8, S9, S10
 * Inner FSM (Executor / Space Engine): S2, S3, S4, S5, S6
 */
export enum FSMState {
  S0_IDLE               = 'S0_IDLE',
  S1_ROUTING            = 'S1_ROUTING',
  S2_EXECUTION          = 'S2_EXECUTION',
  S3_ANALYZE_FAULT      = 'S3_ANALYZE_FAULT',
  S4_PIVOT              = 'S4_PIVOT',
  S5_PAYLOAD_DECOMPOSE  = 'S5_PAYLOAD_DECOMPOSE',
  S6_INSTRUCT_DECOMPOSE = 'S6_INSTRUCT_DECOMPOSE',
  S7_YIELD_TIME         = 'S7_YIELD_TIME',
  S8_HAPI_DELEGATE      = 'S8_HAPI_DELEGATE',
  S9_TERMINAL_SUCC      = 'S9_TERMINAL_SUCC',
  S10_TERMINAL_FAIL     = 'S10_TERMINAL_FAIL',
}

/**
 * Represents a single FSM state transition event for telemetry and debugging.
 */
export interface FSMTransitionEvent {
  /** The state before the transition */
  from: FSMState;
  /** The state after the transition */
  to: FSMState;
  /** The input that triggered the transition (e.g., '429', '404', 'LORENTZ_FORCE', '200_OK') */
  input: string;
  /** Unix timestamp when this transition occurred */
  timestamp: number;
  /** The task/envelope ID this transition belongs to */
  taskId: string;
  /** Mealy output description (e.g., 'BUCKET_COOLING_60s', 'MODEL_DEPRECATED') */
  output?: string;
}
