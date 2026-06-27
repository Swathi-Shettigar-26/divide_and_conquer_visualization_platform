/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { VizStep, TreeData, SortableItem } from '../types';

export function getBinarySearchSteps(sortedArray: SortableItem[], target: SortableItem): VizStep[] {
  const steps: VizStep[] = [];
  const array: SortableItem[] = [...sortedArray];
  let operations = 0;

  const tree: TreeData[] = [
    {
      id: 'root',
      label: 'Root',
      value: `Search [${target}]`,
      depth: 0,
      status: 'active',
    },
  ];

  function addStep(
    low: number,
    high: number,
    mid: number,
    description: string,
    message: string,
    phase: VizStep['phase'],
    subSize: number
  ) {
    steps.push({
      array: [...array],
      highlights: mid !== -1 ? [mid] : [],
      description,
      message,
      tree: JSON.parse(JSON.stringify(tree)),
      depth: Math.floor(Math.log2(array.length || 1)),
      operations,
      subproblemSize: subSize,
      phase,
      leftPointer: low,
      rightPointer: high,
      midPointer: mid,
    });
  }

  function search(low: number, high: number, parentId: string) {
    const size = high - low + 1;
    if (size <= 0) {
      addStep(low, high, -1, 'Not Found', `Search space exhausted. ${target} is not in the array.`, 'not-found', 0);
      return;
    }

    const mid = Math.floor(low + (high - low) / 2);
    operations++;

    const parentNode = findNode(tree, parentId);
    if (parentNode) {
      parentNode.value = array.slice(low, high + 1);
    }

    addStep(low, high, mid, 'Divide', `Checking middle element at index ${mid}. Value is ${array[mid]}.`, 'searching', size);

    if (array[mid] === target) {
      if (parentNode) parentNode.status = 'completed';
      addStep(low, high, mid, 'Found', `Match found! ${target} is at index ${mid}.`, 'found', size);
      return;
    }

    if (parentNode) {
       parentNode.children = [
         {
           id: `${parentId}-next`,
           label: array[mid] > target ? 'Left' : 'Right',
           value: array[mid] > target ? array.slice(low, mid) : array.slice(mid + 1, high + 1),
           depth: parentNode.depth + 1,
           status: 'active',
           parentId
         }
       ];
       parentNode.status = 'completed';
    }

    if (array[mid] > target) {
      search(low, mid - 1, `${parentId}-next`);
    } else {
      search(mid + 1, high, `${parentId}-next`);
    }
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

  search(0, array.length - 1, 'root');
  return steps;
}
