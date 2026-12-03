import { writeFile, unlink } from 'fs/promises';
import { getPreferenceValues } from "@vicinae/api";
import { readFile, readdir, stat } from "node:fs/promises";
import path from 'node:path';


export async function writeNote(content: string, path?: string) {
	const { notesDirectory } = getPreferenceValues();
	try {
		if (path) {
			await writeFile(path, content, "utf8");
		} else {
			const filename = "Quick Note - " + new Date().toISOString().slice(0, 19).replace("T", "-");
			await writeFile(`${notesDirectory}/${filename}`, content, "utf8");
		}
	} catch (error) {
		return error;
	}
}

export async function readNote(path: string) {
	const data = await readFile(path, "utf8");
	const stats = await stat(path);
	return {
		path,
		content: data,
		title: makeTitle(data),
		modifiedTime: stats.mtimeMs,
	};
}

export async function readNotes(dirPath: string) {
	const dirents = await readdir(dirPath, {
		withFileTypes: true,
	});
	const files = dirents.filter((entry) => entry.isFile());

	const notes = await Promise.all(
		files.map(async (entry) => {
			const filePath = path.join(dirPath, entry.name);
			const stats = await stat(filePath);
			const content = await readFile(filePath, 'utf8');

			return {
				path: filePath,
				title: makeTitle(content),
				content,
				modifiedTime: stats.mtimeMs,
			};
		}),
	);
	notes.sort((a, b) => b.modifiedTime - a.modifiedTime);

	return notes;
}

function makeTitle(content: string) {
	return content
		.replace(/[^\w\s]/g, "")
		.split(/\s+/)
		.slice(0, 9)
		.map(word => word.charAt(0).toUpperCase() + word.slice(1))
		.join(" ");;
}

