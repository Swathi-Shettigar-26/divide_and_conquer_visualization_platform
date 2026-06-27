/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AlgorithmType = 'merge-sort' | 'quick-sort' | 'binary-search' | 'bubble-sort';

export type SortableItem = number | string;

export interface TreeData {
  id: string;
  label: string;
  value: SortableItem[] | SortableItem;
  depth: number;
  parentId?: string;
  status: 'active' | 'completed' | 'pending';
  children?: TreeData[];
}

export interface VizStep {
  array: SortableItem[];
  highlights: number[];
  description: string;
  message: string;
  tree: TreeData[];
  depth: number;
  operations: number;
  subproblemSize: number;
  phase: 'divide' | 'conquer' | 'combine' | 'searching' | 'found' | 'not-found' | 'iterative';
  pivotIndex?: number; // for quicksort
  leftPointer?: number; // for binary search or quicksort
  rightPointer?: number; // for binary search or quicksort
  midPointer?: number; // for binary search
}

export interface VizResult {
  steps: VizStep[];
  complexity: string;
}
