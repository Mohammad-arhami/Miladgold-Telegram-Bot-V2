
async function errorMiddleware(ctx, next) {
  try {
    await next();

  } catch (error) {
    console.error("Bot error:", {
      message: error.message,
      updateId: ctx.update?.update_id,
      userId: ctx.from?.id
    });

    try {
      await ctx.reply(
        "❌ مشکلی در پردازش درخواست شما رخ داد. لطفاً دوباره تلاش کنید."
      );
    } catch (replyError) {
      console.error(
        "Could not send error message:",
        replyError.message
      );
    }
  }
}

module.exports = errorMiddleware;
