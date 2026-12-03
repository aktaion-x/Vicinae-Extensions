interface Note {
  title: string;
  content: string;
  path: string;
  modifiedTime: number;
}
interface Preferences {
  notesDirectory: string;
  checkOnDelete: boolean;
};
