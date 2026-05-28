/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { VizStep, TreeData } from '../types';

export function getMergeSortSteps(initialArray: number[]): VizStep[] {
  const steps: VizStep[] = [];
  const array = [...initialArray];
  let operations = 0;

  const tree: TreeData[] = [
    {
      id: 'root',
      label: 'Root',
      value: [...array],
      depth: 0,
      status: 'active',
    },
  ];

  function addStep(
    currentArray: number[],
    highlights: number[],
    description: string,
    message: string,
    depth: number,
    phase: VizStep['phase'],
    subproblemSize: number
  ) {
    steps.push({
      array: [...currentArray],
      highlights: [...highlights],
      description,
      message,
      tree: JSON.parse(JSON.stringify(tree)),
      depth,
      operations,
      subproblemSize,
      phase,
    });
  }

  function mergeSort(arr: number[], start: number, depth: number, parentId: string): number[] {
    const n = arr.length;
    const subproblemSize = n;

    if (n <= 1) {
      // Find the node in the tree and mark as completed
      const node = findNode(tree, parentId);
      if (node) node.status = 'completed';
      
      addStep(
        updateArrayAt(array, start, arr),
        [],
        'Base Case',
        `Subproblem size 1 reached: [${arr[0]}] is sorted by definition.`,
        depth,
        'conquer',
        subproblemSize
      );
      return arr;
    }

    addStep(
      updateArrayAt(array, start, arr),
      [...Array(n).keys()].map(i => i + start),
      'Divide',
      `Splitting subproblem of size ${n} into two halves.`,
      depth,
      'divide',
      subproblemSize
    );

    const mid = Math.floor(n / 2);
    const left = arr.slice(0, mid);
    const right = arr.slice(mid);

    // Update tree with children
    const parentNode = findNode(tree, parentId);
    if (parentNode) {
      const leftId = `${parentId}-L`;
      const rightId = `${parentId}-R`;
      parentNode.children = [
        { id: leftId, label: 'Left', value: [...left], depth: depth + 1, status: 'active', parentId },
        { id: rightId, label: 'Right', value: [...right], depth: depth + 1, status: 'active', parentId },
      ];
      
      const leftSorted = mergeSort(left, start, depth + 1, leftId);
      const rightSorted = mergeSort(right, start + mid, depth + 1, rightId);
      
      const merged = merge(leftSorted, rightSorted, start, depth, parentId);
      
      // Node is now completed
      if (parentNode) parentNode.status = 'completed';
      
      return merged;
    }
    
    return arr;
  }

  function merge(left: number[], right: number[], start: number, depth: number, nodeId: string): number[] {
    const merged: number[] = [];
    let l = 0;
    let r = 0;
    const initialSubSize = left.length + right.length;

    addStep(
      array,
      [...Array(initialSubSize).keys()].map(i => i + start),
      'Combine',
      `Merging ${left.length} element(s) and ${right.length} element(s).`,
      depth,
      'combine',
      initialSubSize
    );

    while (l < left.length && r < right.length) {
      operations++;
      if (left[l] <= right[r]) {
        merged.push(left[l]);
        l++;
      } else {
        merged.push(right[r]);
        r++;
      }
      
      // Update global array for visualization
      const tempMerged = [...merged, ...left.slice(l), ...right.slice(r)];
      for (let i = 0; i < tempMerged.length; i++) {
        array[start + i] = tempMerged[i];
      }

      addStep(
        array,
        [start + l + r - 1],
        'Combine (Step)',
        `Comparing and merging elements. Current count: ${operations}`,
        depth,
        'combine',
        initialSubSize
      );
    }

    while (l < left.length) {
      merged.push(left[l]);
      l++;
      array[start + merged.length - 1] = merged[merged.length - 1];
    }
    while (r < right.length) {
      merged.push(right[r]);
      r++;
      array[start + merged.length - 1] = merged[merged.length - 1];
    }

    addStep(
      array,
      [...Array(merged.length).keys()].map(i => i + start),
      'Combine (Final)',
      `Subproblem at depth ${depth} merged and sorted.`,
      depth,
      'combine',
      merged.length
    );

    return merged;
  }

  function findNode(nodes: TreeData[], id: string): TreeData | undefined {
    for (const node of nodes) {
      if (node.id === id) return node;
      if (node.children) {
        const found = findNode(node.children, id);
        if (found) return found;
      }
    }
    return undefined;
  }

  function updateArrayAt(target: number[], start: number, sub: number[]): number[] {
    const newArr = [...target];
    for (let i = 0; i < sub.length; i++) {
      newArr[start + i] = sub[i];
    }
    return newArr;
  }

  mergeSort(array, 0, 0, 'root');
  
  return steps;
}
