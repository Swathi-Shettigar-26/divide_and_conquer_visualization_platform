import { SortableItem, VizStep, TreeData } from '../types';

export function getBubbleSortSteps(initialArray: SortableItem[]): VizStep[] {
  const steps: VizStep[] = [];
  const array = [...initialArray];
  const n = array.length;
  let operations = 0;

  // Since Bubble Sort is iterative, we'll just have a single "tree" node representing the whole array
  const tree: TreeData[] = [{
    id: 'root',
    label: 'Bubble Sort',
    value: [...array],
    depth: 0,
    status: 'active'
  }];

  steps.push({
    array: [...array],
    highlights: [],
    description: 'Start',
    message: 'Starting Bubble Sort. We will repeatedly swap adjacent elements if they are in the wrong order.',
    tree: [...tree],
    depth: 0,
    operations,
    subproblemSize: n,
    phase: 'iterative'
  });

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      operations++;
      steps.push({
        array: [...array],
        highlights: [j, j + 1],
        description: 'Compare',
        message: `Comparing elements at index ${j} and ${j + 1}.`,
        tree: [{ ...tree[0], value: [...array] }],
        depth: 0,
        operations,
        subproblemSize: n,
        phase: 'iterative',
        leftPointer: j,
        rightPointer: j + 1
      });

      if (array[j] > array[j + 1]) {
        operations++;
        // Swap
        const temp = array[j];
        array[j] = array[j + 1];
        array[j + 1] = temp;
        swapped = true;

        steps.push({
          array: [...array],
          highlights: [j, j + 1],
          description: 'Swap',
          message: `Swapped elements because ${array[j + 1]} is less than ${array[j]}.`,
          tree: [{ ...tree[0], value: [...array] }],
          depth: 0,
          operations,
          subproblemSize: n,
          phase: 'iterative',
          leftPointer: j,
          rightPointer: j + 1
        });
      }
    }
    if (!swapped) {
      break;
    }
  }

  steps.push({
    array: [...array],
    highlights: [],
    description: 'Done',
    message: 'Array is sorted.',
    tree: [{ ...tree[0], value: [...array], status: 'completed' }],
    depth: 0,
    operations,
    subproblemSize: n,
    phase: 'iterative'
  });

  return steps;
}
