/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { VizStep, TreeData, SortableItem } from '../types';

export function getQuickSortSteps(initialArray: SortableItem[]): VizStep[] {
  const steps: VizStep[] = [];
  const array: SortableItem[] = [...initialArray];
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
    currentArray: SortableItem[],
    highlights: number[],
    description: string,
    message: string,
    depth: number,
    phase: VizStep['phase'],
    subproblemSize: number,
    pivotIndex?: number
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
      pivotIndex,
    });
  }

  function quickSort(low: number, high: number, depth: number, parentId: string) {
    const size = high - low + 1;
    if (size <= 0) return;

    const currentSub = array.slice(low, high + 1);
    const parentNode = findNode(tree, parentId);

    if (low < high) {
      addStep(
        array,
        [...Array(size).keys()].map(i => i + low),
        'Divide',
        `Current subproblem size ${size}. Selecting pivot.`,
        depth,
        'divide',
        size
      );

      const pivotIndex = partition(low, high, depth, parentId);
      
      const leftSize = pivotIndex - low;
      const rightSize = high - pivotIndex;

      if (parentNode) {
        parentNode.children = [];
        if (leftSize > 0) {
          parentNode.children.push({
            id: `${parentId}-L`,
            label: 'Left',
            value: array.slice(low, pivotIndex),
            depth: depth + 1,
            status: 'active',
            parentId,
          });
        }
        if (rightSize > 0) {
          parentNode.children.push({
            id: `${parentId}-R`,
            label: 'Right',
            value: array.slice(pivotIndex + 1, high + 1),
            depth: depth + 1,
            status: 'active',
            parentId,
          });
        }
      }

      quickSort(low, pivotIndex - 1, depth + 1, `${parentId}-L`);
      quickSort(pivotIndex + 1, high, depth + 1, `${parentId}-R`);
      
      if (parentNode) parentNode.status = 'completed';
    } else if (size === 1) {
      if (parentNode) parentNode.status = 'completed';
      addStep(
        array,
        [low],
        'Base Case',
        'Subproblem size 1. Already sorted.',
        depth,
        'conquer',
        1
      );
    }
  }

  function partition(low: number, high: number, depth: number, parentId: string): number {
    const pivot = array[high];
    let i = low - 1;

    addStep(
      array,
      [high],
      'Partitioning',
      `Using ${pivot} as the pivot element.`,
      depth,
      'divide',
      high - low + 1,
      high
    );

    for (let j = low; j < high; j++) {
      operations++;
      addStep(
        array,
        [j, high],
        'Comparing',
        `Comparing ${array[j]} with pivot ${pivot}.`,
        depth,
        'divide',
        high - low + 1,
        high
      );

      if (array[j] < pivot) {
        i++;
        [array[i], array[j]] = [array[j], array[i]];
        addStep(
          array,
          [i, j],
          'Swapping',
          `${array[i]} is smaller than pivot. Moving to left side.`,
          depth,
          'divide',
          high - low + 1,
          high
        );
      }
    }

    [array[i + 1], array[high]] = [array[high], array[i + 1]];
    addStep(
      array,
      [i + 1],
      'Final Pivot Swap',
      `Placing pivot at its correct sorted position.`,
      depth,
      'conquer',
      high - low + 1,
      i + 1
    );

    return i + 1;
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

  quickSort(0, array.length - 1, 0, 'root');
  return steps;
}
