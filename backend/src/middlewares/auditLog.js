const pool = require('../../config/database');

const auditLog = (action, resourceType = null) => {
  return async (req, res, next) => {
    // Store original json method
    const originalJson = res.json;

    // Override json method to capture response
    res.json = function(data) {
      // Log the action after successful response
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const logData = {
          user_id: req.user?.id || null,
          action,
          resource_type: resourceType,
          resource_id: req.params.id || data?.data?.id || null,
          description: `${action} performed on ${resourceType || 'resource'}`,
          ip_address: req.ip || req.connection.remoteAddress,
          user_agent: req.get('user-agent'),
          metadata: {
            method: req.method,
            path: req.path,
            body: req.body,
            query: req.query
          }
        };

        // Async log (don't wait for it)
        pool.query(
          `INSERT INTO audit_logs 
           (user_id, action, resource_type, resource_id, description, ip_address, user_agent, metadata) 
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            logData.user_id,
            logData.action,
            logData.resource_type,
            logData.resource_id,
            logData.description,
            logData.ip_address,
            logData.user_agent,
            JSON.stringify(logData.metadata)
          ]
        ).catch(err => console.error('Audit log error:', err));
      }

      // Call original json method
      return originalJson.call(this, data);
    };

    next();
  };
};

module.exports = auditLog;
