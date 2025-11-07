const amqp = require("amqplib/callback_api");

const RABBITMQ_URL = process.env.RABBITMQ_URL || "amqp://localhost";
const EXCHANGE_NAME = process.env.RABBITMQ_EXCHANGE || "logs";

// Consume messages from a fanout exchange
const receiveFromRabbitMQ = () => {
  try {
    amqp.connect(RABBITMQ_URL, (connErr, connection) => {
      if (connErr) {
        console.error("RabbitMQ connection error:", connErr.message);
        return;
      }

      connection.createChannel((chErr, channel) => {
        if (chErr) {
          console.error("RabbitMQ channel error:", chErr.message);
          return;
        }

        channel.assertExchange(EXCHANGE_NAME, "fanout", { durable: false });
        channel.assertQueue("", { exclusive: true }, (qErr, q) => {
          if (qErr) {
            console.error("RabbitMQ queue error:", qErr.message);
            return;
          }

          console.log("[*] Waiting for logs. To exit press CTRL+C");
          channel.bindQueue(q.queue, EXCHANGE_NAME, "");
          channel.consume(
            q.queue,
            (msg) => {
              if (msg && msg.content) {
                console.log(`[x] Received: ${msg.content.toString()}`);
              }
            },
            { noAck: true }
          );
        });
      });
    });
  } catch (e) {
    console.error("Unexpected RabbitMQ error:", e.message);
  }
};

// CLI entry point: start a consumer when run directly
if (require.main === module) {
  receiveFromRabbitMQ();
}

module.exports = { receiveFromRabbitMQ };
