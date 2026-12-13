(() => {
  // Install an adapter later with setAdapter({ requestFeedback }).
  // requestFeedback(payload, { signal }) resolves to { conversationId, message }.
  // The adapter calls the app server. Server-side code owns Dify credentials.
  let adapter = null;
  window.jianlianAgent = {
    createFeedbackPayload(state, context) {
      const plan = context.plans.find(item => item.id === state.planId);
      return {
        version: 1, text: state.text.trim(), planId: plan?.id || null,
        planSnapshot: plan ? structuredClone(plan) : null,
        recentRecords: structuredClone(context.history.filter(record => record.mode === 'detail' && (!plan || record.planId === plan.id)).slice(-10)),
      };
    },
    setAdapter(value) {
      if (value !== null && typeof value?.requestFeedback !== 'function') throw new TypeError('Adapter must implement requestFeedback');
      adapter = value;
    },
    get connected() { return Boolean(adapter); },
    async requestFeedback(payload, options) {
      if (!adapter) throw new Error('训练反馈服务待接入');
      return adapter.requestFeedback(payload, options);
    },
  };
})();
