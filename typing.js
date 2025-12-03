var quotes = [
  "It is not the critic who counts; not the man who points out how the strong man stumbles, or where the doer of deeds could have done them better. The credit belongs to the man who is actually in the arena, whose face is marred by dust and sweat and blood; who strives valiantly; who errs, who comes short again and again, because there is no effort without error and shortcoming; but who does actually strive to do the deeds; who knows great enthusiasms, the great devotions; who spends himself in a worthy cause; who at the best knows in the end the triumph of high achievement, and who at the worst, if he fails, at least fails while daring greatly, so that his place shall never be with those cold and timid souls who neither know victory nor defeat.",
  "My mission in life is not merely to survive, but to thrive; and to do so with some passion, some compassion, some humor, and some style. There is no greater agony than bearing an untold story inside you. I've learned that people will forget what you said, people will forget what you did, but people will never forget how you made them feel.",
  "Vulnerability is not weakness. And that myth is profoundly dangerous. When we stop trying to be everything to everyone, we can be everything to someone—and more importantly, we can be ourselves. A lot of cheap seats in the arena are filled with people who never venture onto the floor. They just hurl mean comments and put-downs from a safe distance. The problem is, when we stop caring what people think and feel, we lose our capacity for connection. When we're defined by what people think, we lose the courage to be vulnerable. So we have to find the sweet spot where we're aware of other people's opinions and not subject to them.",
];

class Trainer {
  static STATES = {
    HALTED: 0,
    NO_MISTAKE: 1,
    MISTAKE: 2,
  };

  constructor() {
    this.wordList_ = [];
    this.currentWordIdx_ = 0;
    this.state_ = Trainer.STATES.HALTED;
    this.startTime_ = null;
    this.charsTyped_ = 0;
    this.mistakesMade_ = 0;
  }

  reset() {
    this.wordList_ = [];
    this.currentWordIdx_ = 0;
    this.state_ = Trainer.STATES.HALTED;
    this.startTime_ = null;
    this.charsTyped_ = 0;
    this.mistakesMade_ = 0;
  }

  // Load a random quote into the box and reset the current state.
  loadQuote() {
    // Reset the state, eg. characters typed, etc.
    this.reset();

    // Get the quotes.
    if (quotes.length === 0) {
      console.error("No quotes");
      return;
    }
    const index = Math.floor(Math.random() * quotes.length);
    let quote = quotes[index];
    if (quote.length === 0) {
      console.error("Empty quote at index " + index);
      return;
    }

    // Set up the game.
    const wordList = quote.split(" ");
    const htmlWordList = [];

    // Do some per-word processing to build up the wordList.
    for (let i = 0; i < wordList.length; i++) {
      const word = wordList[i].trim();
      if (word === "") {
        continue;
      }
      // Require the space after each word to advance.
      this.wordList_.push(word + " ");
      htmlWordList.push('<span id="word_' + i + '">' + word + "</span>");
    }
    // Don't require a space to advance the last word.
    const lastWord = this.wordList_[this.wordList_.length - 1];
    this.wordList_[this.wordList_.length - 1] = lastWord.trim();

    quote = htmlWordList.join(" ");

    // Set up the view.
    document.getElementById("words").innerHTML = quote;
    document.getElementById("new_quote").style.display = "none";
    document.getElementById("entry_box").style.display = "block";
    document.getElementById("entry_box").focus();
  }

  bindNewQuote() {
    const newQuote = document.getElementById("new_quote");
    newQuote.addEventListener("click", () => {
      this.loadQuote();
    });
  }

  // Attach the handleInput function to the entry box.
  bindEntryBox() {
    const entryBox = document.getElementById("entry_box");
    entryBox.addEventListener("input", () => {
      this.handleInput();
    });
  }

  // Callback to be called when the text in the input box has changed.
  handleInput() {
    // Initialize the round when the user begins typing.
    if (this.state_ === Trainer.STATES.HALTED) {
      this.startQuote();
    }
    const entryBox = document.getElementById("entry_box");
    const word = this.wordList_[this.currentWordIdx_];
    const entered = entryBox.value;

    // If they've typed an entire word in correctly.
    if (entered === word) {
      document.getElementById("word_" + this.currentWordIdx_).className = "";
      ++this.currentWordIdx_;
      this.finishWord();
      if (this.currentWordIdx_ === this.wordList_.length) {
        this.finishQuote();
      }
      document.getElementById("word_" + this.currentWordIdx_).className =
        "active";
      return;
    }

    // If they're part-way through a word, without a mistake.
    if (word.indexOf(entered) === 0) {
      ++this.charsTyped_;

      // Recover from a previous mistake.
      if (this.state_ === Trainer.STATES.MISTAKE) {
        entryBox.style.backgroundColor = "";
        this.state_ = Trainer.STATES.NO_MISTAKE;
      }
      return;
    }

    // At this point, the user has made an error.
    if (this.state_ === Trainer.STATES.MISTAKE) {
      return;
    }
    this.state_ = Trainer.STATES.MISTAKE;
    ++this.mistakesMade_;
    this.updateStats();
    entryBox.style.backgroundColor = "#ffe6e6";
  }

  // Helper function for when the user has successfully completed a word.
  finishWord() {
    document.getElementById("entry_box").value = "";
    this.updateStats();
  }

  // Update the WPM, CPS, Accuracy stats.
  updateStats() {
    const currentTime = Date.now();
    const elapsed = (currentTime - this.startTime_) / 1000;

    const wpm = this.charsTyped_ / 5 / (elapsed / 60);
    var accuracy = 1.0 - this.mistakesMade_ / this.charsTyped_;
    accuracy = Math.min(accuracy * 100.0, 100.0);

    document.getElementById("stat_wpm").textContent = wpm.toFixed();
    document.getElementById("stat_accuracy").textContent = accuracy.toFixed(1);
  }

  // Helper for recording when the user started typing.
  startQuote() {
    this.state_ = Trainer.STATES.NO_MISTAKE;
    this.startTime_ = Date.now();
    document.getElementById("word_0").className = "active";
  }

  // Helper for handling when the user finished the quote.
  finishQuote() {
    this.state_ = Trainer.STATES.HALTED;
    document.getElementById("entry_box").style.display = "none";
    document.getElementById("new_quote").style.display = "block";
    document.getElementById("new_quote").focus();
  }
}

window.TrainerApp = new Trainer();
