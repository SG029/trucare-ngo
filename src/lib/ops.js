// Field operation sentinels understood by both the Firebase and demo adapters.
export const op = {
  inc: (n = 1) => ({ __op: 'inc', n }),
  union: (...v) => ({ __op: 'union', v }),
  remove: (...v) => ({ __op: 'remove', v }),
  del: () => ({ __op: 'del' }),
};
export const isOp = (v) => v && typeof v === 'object' && '__op' in v;
