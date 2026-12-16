/** An error whose message is meant for the user (Turkish UI text). */
export class DiaryInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DiaryInputError";
  }
}
