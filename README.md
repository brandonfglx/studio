<div align="center">
	<h1>studio</h1>
	<picture>
		<img src="./resources/demo/demo.png" alt="studio demo">
	</picture>
	<h2>A dashboard with "studios" for timed writing, coding, or studying</h2>
</div>

## Quick Start

Check out `studio` [here.](https://brandonfglx.github.io/studio)

## Features

- Essay: a simple interface to write an essay - can be timed, have a PDF reference, be simple (text only) or complex (Markdown + LATeX), or a combination of them
- Code: a simple interface to write code - can be timed, have a PDF reference, or a combination of them
- Multi: a simple interface to quiz yourself using multiple choice questions - import questions and answers using JSON
- Short: a simple interface for answering short answer questions - import questions and suggested answer(s) using JSON

## Technicals

- Studios
  - Each studio is derived from a "base" template where it can be later referenced generically by the frontend (e.g. the dashboard sidebar). Currently, there are three main types of studios: code, writing, and quiz. Essay relies on the writing studio and Multi & Short relies on the quiz studio. In essence, these studios provide the main interface and logic to achieve the most basic requirements. For example, the writing studio has a simple mode (just a `<textarea>`) and a complex mode (with support for Markdown and LATeX). The quiz studio, on the other hand, is mostly handwritten and relies very little on external dependenceies. Code supports many popular languages including (but not limited to) Java, JavaScript, Python, C / C++, Rust, and TypeScript.
- Dependencies
  - Both the writing and code studios use some external dependencies, mainly [`codemirror`](https://codemirror.net/), [`bytemd`](https://bytemd.js.org/), and [`katex`](https://katex.org/). These dependencies remove much of the "spaghetti" code needed to implement a fully-functioning Markdown processor from scratch. Plus, dependencies help speed up production time, especially with syntax highlighting for the code studio.
- Timer & Other Features
  - For the timer present at the top of every studio, it uses a shared system for all studios. The timer is managed by [StudioTimer](./src/lib/components/studio/StudioTimer.svelte) and is used throughout the program. Since all processes are run on-device, studio relies on the browser's capabilities to function to its full extent. For example, Essay and Code have the option to open up a PDF file on the side. This leverages the browser's `<iframe>` capability to load a PDF in a native view while also being able to refer to the user's writing.

## Multi JSON Template

```JSON
{
	"title": "My Multi Quiz",
	"questions": [
		{
			"question": "Question 1",
			"options": ["Option 1", "Option 2", "Option 3", "Option 4"],
			"answer": 0
		},
		{
			"question": "Question 2",
			"options": ["Option 1", "Option 2", "Option 3", "Option 4"],
			"answer": "Option 3"
		}
	]
}
```

## Short JSON Template

```JSON
{
	"title": "My Short Quiz",
	"questions": [
		{
			"question": "Question 1",
			"answer": ["answer 1", "answer 2"]
		},
		{
			"question": "Question 2",
			"answer": ["answer 1"]
		}
	]
}
```

## License

`studio` is licensed under [GNU General Public License Version 3](./LICENSE).
