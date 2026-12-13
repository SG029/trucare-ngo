import { writeFileSync } from 'node:fs';
import path from 'node:path';

export default class SlowStepReporter {
  constructor() {
    this.slowSteps = [];
    this.runId = new Date().toISOString().replace(/[:.]/g, '-');
  }

  onStepEnd(test, result, step) {
    if (step.duration >= 3000) {
      this.slowSteps.push({
        test: test.titlePath().join(' › '),
        step: step.title,
        durationMs: step.duration,
        outcome: step.error ? 'failed' : 'completed',
      });
    }
  }

  onEnd() {
    const output = path.join(process.cwd(), `e2e-slow-steps-${this.runId}.json`);
    writeFileSync(output, `${JSON.stringify(this.slowSteps, null, 2)}\n`);
    console.log(`Steps >= 3s: ${this.slowSteps.length} (details: ${path.basename(output)})`);
  }
}
