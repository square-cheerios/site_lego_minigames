from flask import Flask, render_template, request, redirect, url_for, session
import json
import random
from pathlib import Path

app = Flask(__name__)
app.secret_key = "lego_secret_key"

BASE_DIR = Path(__file__).parent


def load_json(file_name):
    file_path = BASE_DIR / "data" / file_name

    with open(file_path, "r", encoding="utf-8") as file:
        return json.load(file)


@app.route("/")
def home():
    return render_template("index.html")


# ---------------- TRIVIA GAME ----------------

@app.route("/trivia", methods=["GET", "POST"])
def trivia():
    all_questions = load_json("trivia_questions.json")

    if request.method == "GET" and request.args.get("difficulty"):
        difficulty = request.args.get("difficulty")

        session["trivia_difficulty"] = difficulty
        session["trivia_index"] = 0
        session["trivia_score"] = 0
        session["trivia_finished"] = False

    if "trivia_difficulty" not in session:
        return render_template("trivia.html", choosing_difficulty=True)

    difficulty = session["trivia_difficulty"]

    questions = []

    for question in all_questions:
        if question["difficulty"] == difficulty:
            questions.append(question)

    if "trivia_index" not in session:
        session["trivia_index"] = 0
        session["trivia_score"] = 0
        session["trivia_finished"] = False

    index = session["trivia_index"]

    if request.method == "POST":
        user_answer = request.form.get("answer")
        correct_answer = questions[index]["answer"]

        if user_answer == correct_answer:
            session["trivia_score"] += 1

        session["trivia_index"] += 1
        index = session["trivia_index"]

        if index >= len(questions):
            session["trivia_finished"] = True

    if session["trivia_finished"]:
        return render_template(
            "trivia.html",
            choosing_difficulty=False,
            finished=True,
            score=session["trivia_score"],
            total=len(questions),
            difficulty=difficulty
        )

    current_question = questions[index]

    return render_template(
        "trivia.html",
        choosing_difficulty=False,
        finished=False,
        question=current_question,
        question_number=index + 1,
        total=len(questions),
        difficulty=difficulty
    )


@app.route("/trivia/restart")
def restart_trivia():
    session.pop("trivia_index", None)
    session.pop("trivia_score", None)
    session.pop("trivia_finished", None)
    session.pop("trivia_difficulty", None)

    return redirect(url_for("trivia"))


@app.route("/trivia/change-difficulty")
def change_trivia_difficulty():
    session.pop("trivia_index", None)
    session.pop("trivia_score", None)
    session.pop("trivia_finished", None)
    session.pop("trivia_difficulty", None)

    return redirect(url_for("trivia"))

# ---------------- HANGMAN GAME ----------------

@app.route("/hangman", methods=["GET", "POST"])
def hangman():
    themes = load_json("lego_themes.json")

    if "hangman_word" not in session:
        selected_theme = random.choice(themes)

        session["hangman_word"] = selected_theme["answer"].upper()
        session["hangman_hint"] = selected_theme["hint"]
        session["guessed_letters"] = []
        session["wrong_letters"] = []
        session["attempts_left"] = 5
        session["hangman_finished"] = False
        session["hangman_won"] = False

    word = session["hangman_word"]
    guessed_letters = session["guessed_letters"]
    wrong_letters = session["wrong_letters"]

    if request.method == "POST" and not session["hangman_finished"]:
        letter = request.form.get("letter", "").upper()

        if len(letter) == 1 and letter.isalpha():
            if letter in word:
                if letter not in guessed_letters:
                    guessed_letters.append(letter)
            else:
                if letter not in wrong_letters:
                    wrong_letters.append(letter)
                    session["attempts_left"] -= 1

        session["guessed_letters"] = guessed_letters
        session["wrong_letters"] = wrong_letters

    displayed_word = ""

    for char in word:
        if char == " ":
            displayed_word += "   "
        elif char in guessed_letters:
            displayed_word += char + " "
        else:
            displayed_word += "_ "

    all_letters_guessed = True

    for char in word:
        if char != " " and char not in guessed_letters:
            all_letters_guessed = False

    if all_letters_guessed:
        session["hangman_finished"] = True
        session["hangman_won"] = True

    if session["attempts_left"] <= 0:
        session["hangman_finished"] = True
        session["hangman_won"] = False

    wrong_count = len(wrong_letters)
    hangman_image = None

    if wrong_count == 1:
        hangman_image = "hangman/lego_1_legs.png"
    elif wrong_count == 2:
        hangman_image = "hangman/lego_2_body.png"
    elif wrong_count == 3:
        hangman_image = "hangman/lego_3_arms.png"
    elif wrong_count == 4:
        hangman_image = "hangman/lego_4_head.png"
    elif wrong_count >= 5:
        hangman_image = "hangman/lego_5_complete.png"

    return render_template(
        "hangman.html",
        displayed_word=displayed_word,
        hint=session["hangman_hint"],
        wrong_letters=wrong_letters,
        attempts_left=session["attempts_left"],
        finished=session["hangman_finished"],
        won=session["hangman_won"],
        answer=word,
        hangman_image=hangman_image,
        wrong_count=wrong_count
    )


@app.route("/hangman/restart")
def restart_hangman():
    session.pop("hangman_word", None)
    session.pop("hangman_hint", None)
    session.pop("guessed_letters", None)
    session.pop("wrong_letters", None)
    session.pop("attempts_left", None)
    session.pop("hangman_finished", None)
    session.pop("hangman_won", None)

    return redirect(url_for("hangman"))

# ---------------- MEMORY GAME ----------------

@app.route("/memory")
def memory():
    return render_template("memory.html")


# ---------------- PLATFORMER GAME ----------------

@app.route("/platformer")
def platformer():
    return render_template("platformer.html")


if __name__ == "__main__":
    app.run(debug=True)