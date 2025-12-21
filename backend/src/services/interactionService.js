const Interaction = require('../models/Interaction');

class InteractionService {
  static async analyze(medicines) {
    const results = [];

    for (let i = 0; i < medicines.length; i++) {
      for (let j = i + 1; j < medicines.length; j++) {
        const interaction = await Interaction.findInteraction(
          medicines[i],
          medicines[j]
        );

        if (interaction) {
          results.push(interaction);
        }
      }
    }

    return results;
  }
}

module.exports = InteractionService;
