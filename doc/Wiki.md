<!--
  Licensed to the Apache Software Foundation (ASF) under one or more
  contributor license agreements.  See the NOTICE file distributed with
  this work for additional information regarding copyright ownership.
  The ASF licenses this file to You under the Apache License, Version 2.0
  (the "License"); you may not use this file except in compliance with
  the License.  You may obtain a copy of the License at

      http://www.apache.org/licenses/LICENSE-2.0

  Unless required by applicable law or agreed to in writing, software
  distributed under the License is distributed on an "AS IS" BASIS,
  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  See the License for the specific language governing permissions and
  limitations under the License.
-->

![](images/asf-daffodil-logo.svg)

# Apache Daffodil™ Extension for Visual Studio Code

The Apache Daffodil™ Extension for Visual Studio Code is an extension to the Microsoft® Visual Studio Code (VS Code) editor which enables [Data Format Description Language (DFDL)](https://daffodil.apache.org/docs/dfdl/) syntax highlighting, code completion, and the interactive debugging of DFDL Schema parsing operations using [Apache Daffodil™](https://daffodil.apache.org/).

DFDL is a data modeling language used to describe file formats.  The DFDL language is a subset of eXtensible Markup Language (XML) Schema Definition (XSD). File formats are rich and complex-- it requires a modeling language to describe them. Developing DFDL Schemas can be challenging, requiring a lot of iterative development, and testing.

The purpose of Apache Daffodil™ Extension for Visual Studio Code is to ease the burden on DFDL Schema developers, enabling them to develop high-quality, DFDL Schemas, in less time.  VS Code is free, open source, cross-platform, well-maintained, extensible, and ubiquitous in the developer community. These attributes align well with the Apache Daffodil™ project and the Apache Daffodil™ Extension for Visual Studio Code.

## Table of Contents


- [Apache Daffodil™ Extension for Visual Studio Code](#apache-daffodil-extension-for-visual-studio-code)
   * [Table of Contents](#table-of-contents)
   * [Bundled Tools in the Apache Daffodil™ Extension for Visual Studio Code](#bundled-tools-in-the-apache-daffodil-extension-for-visual-studio-code)
      + [DFDL Syntax Highlighting](#dfdl-syntax-highlighting)
      + [DFDL Schema Code Completion](#dfdl-schema-code-completion)
      + [Addition of Intellisense Hover Capability](#addition-of-intellisense-hover-capability)
      + [Daffodil Data Parse Debugger](#daffodil-data-parse-debugger)
      + [Data Editor](#data-editor)
      + [Daffodil Test Data Markup Language (TDML)](#daffodil-test-data-markup-language-tdml)
- [Prerequisites](#prerequisites)
- [Installing the Apache Daffodil™ Extension for Visual Studio Code](#installing-the-apache-daffodil-extension-for-visual-studio-code)
   * [Option 1: Install the Apache Daffodil™ Extension for Visual Studio Code From the Visual Studio Code Extension Marketplace](#option-1-install-the-apache-daffodil-extension-for-visual-studio-code-from-the-visual-studio-code-extension-marketplace)
   * [Option 2: Install the Latest .Vsix File From the Apache Daffodil™ Extension for Visual Studio Code Release Page](#option-2-install-the-latest-vsix-file-from-the-apache-daffodil-extension-for-visual-studio-code-release-page)
- [Introductory Guide](#introductory-guide)
- [DFDL Schema Authoring Using Code Completion](#dfdl-schema-authoring-using-code-completion)
   * [Set the Editor to "dfdl" mode](#set-the-editor-to-dfdl-mode)
   * [DFDL Schema Authoring Features](#dfdl-schema-authoring-features)
- [Debugging a DFDL Schema Using the Apache Daffodil™ Extension for Visual Studio Code’s Bundled Daffodil Data Parse Debugger](#debugging-a-dfdl-schema-using-the-apache-daffodil-extension-for-visual-studio-codes-bundled-daffodil-data-parse-debugger)
   * [Debug Configuration](#debug-configuration)
  * [Schema Compile and Parser Cache Reuse](#schema-compile-and-parser-cache-reuse)
   * [Dropdown for Log Level](#dropdown-for-log-level)
   * [Variable Configuration](#variable-configuration)
   * [Tunable Configuration](#tunable-configuration)
   * [Root element and namespace auto suggestions/finding](#root-element-and-namespace-auto-suggestionsfinding)
   * [Launch a DFDL Parse Debugging Session](#launch-a-dfdl-parse-debugging-session)
   * [Other Options for Launching a DFDL Parse Debugging Session](#other-options-for-launching-a-dfdl-parse-debugging-session)
   * [Debug Execution](#debug-execution)
   * [Setting Breakpoints in the schema](#setting-breakpoints-in-the-schema)
   * [Custom DFDL Debugger Views](#custom-dfdl-debugger-views)
      + [Infoset Tools](#infoset-tools)
      + [Inputstream Hex Viewer](#inputstream-hex-viewer)
- [DFDL Command Panel](#dfdl-command-panel)
- [TDML Support](#tdml-support)
- [Data Editor](#data-editor-1)
   * [Navigation](#navigation)
   * [Keyboard Shortcuts](#keyboard-shortcuts)
- [Extension Settings](#extension-settings)
- [Known Issues in v1.6.0](#known-issues-in-v160)
   * [General Issues](#general-issues)
- [Reporting Problems and Requesting New Features](#reporting-problems-and-requesting-new-features)
- [Getting Help](#getting-help)
- [Contributing](#contributing)
- [Additional Resources](#additional-resources)

## Bundled Tools in the Apache Daffodil™ Extension for Visual Studio Code

### [DFDL Syntax Highlighting](https://github.com/apache/daffodil-vscode/wiki/Apache-Daffodil%E2%84%A2-Extension-for-Visual-Studio-Code:-v1.4.1#set-the-editor-to-dfdl-mode)

DFDL is rich and complex.  Developers using modern code editors expect some degree of built-in language support for the language they are developing, and DFDL should be no different.  The Apache Daffodil™ Extension for Visual Studio Code provides syntax highlighting to improve the readability and context of the text.  In addition, the syntax highlighting provides feedback to the developer indicating the structure and code appear syntactically correct.

### [DFDL Schema Code Completion](https://github.com/apache/daffodil-vscode/wiki/Apache-Daffodil%E2%84%A2-Extension-for-Visual-Studio-Code:-v1.4.1#dfdl-schema-authoring-using-code-completion)

The Apache Daffodil™ Extension for Visual Studio Code provides code completion, also known as “Intellisense”, offering context-aware code segment predictions that can dramatically speed up DFDL Schema development by reducing keyboard input, memorization by the developer, and typos.

### Addition of Intellisense Hover Capability
Hovering over a DFDL schema element will provide information about that DFDL element.
![DFDL-hover](https://github.com/apache/daffodil-vscode/assets/72815523/40f7cec0-2d02-439e-83be-99f02b689f21)

### [Daffodil Data Parse Debugger](https://github.com/apache/daffodil-vscode/wiki/Apache-Daffodil%E2%84%A2-Extension-for-Visual-Studio-Code:-v1.4.1#debugging-a-dfdl-schema-using-the-apache-daffodil-extension-for-visual-studio-codes-bundled-daffodil-data-parse-debugger)

The Apache Daffodil™ Extension for Visual Studio Code provides a Daffodil Data Parse Debugger which enables the developer to carefully control the execution of Apache Daffodil™ parse operations.  Given a DFDL Schema and a target data file, the developer can step through the execution of a parse line by line, or until the parse reaches some developer-defined location, known as a breakpoint, in the DFDL Schema.  What is particularly helpful is that the developer can watch the parsed output, known as the "infoset", as it’s being created by the parser, and see where the parser is parsing in the data file-- enabling the developer to quickly discover and correct issues, improving DFDL Schema development and testing cycles.

### [Data Editor](https://github.com/apache/daffodil-vscode/wiki/Apache-Daffodil%E2%84%A2-Extension-for-Visual-Studio-Code:-v1.4.1#data-editor-1)

<img width="800" height="435" alt="image" src="https://github.com/user-attachments/assets/2373bc28-8bf8-47aa-bba2-0b01b5648e96" />

The Apache Daffodil™ Extension for Visual Studio Code provides an integrated data editor.  It is akin to a hex editor but tuned specifically for challenging Daffodil use cases.  As an editor designed for Daffodil developers by Daffodil developers, features of the tool will evolve quickly to address the specific needs of the Daffodil community.

### [Daffodil Test Data Markup Language (TDML)](https://github.com/apache/daffodil-vscode/wiki/Apache-Daffodil%E2%84%A2-Extension-for-Visual-Studio-Code:-v1.4.1#tdml-support)

The Apache Daffodil™ Extension for Visual Studio Code provides TDML support. [TDML is a way of specifying a DFDL schema, input test data, and expected result or expected error/diagnostic messages, all self-contained in an XML file](https://daffodil.apache.org/tdml/). By convention, a TDML file uses the file extension `.tdml`, or `.tdml.xml`.

TDML files can be included for inquiries about DFDL's inner workings. For example, when uploading files to the Daffodil users mailing list, it may be easier to upload a zip file containing a TDML file, the DFDL Schema file, the input data file, and, optionally, the infoset file. Sending this file to the users mailing list will allow other users to unpack your zip file and run your test case. It becomes even easier if you have multiple test cases. It allows for a level of precision that is often lacking, but also often required when discussing complex data format issues. As such, providing a TDML file along with a bug report is the best way to demonstrate a problem. [You can read more about TDML on the Apache Daffodil™ website](https://daffodil.apache.org/tdml/).

# Prerequisites

This guide assumes VS Code and a Java Runtime Environment (Java 8 or greater) are installed.

* [Install VS Code, version 1.82.0 or greater](https://code.visualstudio.com/download)
* [Install Java Runtime 8 or greater](https://docs.oracle.com/goldengate/1212/gg-winux/GDRAD/java.htm#BGBFJHAB)
* On Linux, glibc 2.31 or greater is required
* Java 17 or higher may be required, depending on the Daffodil version. Please refer to the requirements for your version of [Daffodil](https://daffodil.apache.org/libraryAndCLI/).

# Installing the Apache Daffodil™ Extension for Visual Studio Code

The Apache Daffodil™ Extension for Visual Studio Code can be installed using one of two methods.

## Option 1: Install the Apache Daffodil™ Extension for Visual Studio Code From the Visual Studio Code Extension Marketplace

The Apache Daffodil™ Extension for Visual Studio Code is available in the [Visual Studio Code Extension Marketplace](https://marketplace.visualstudio.com/vscode). This option is recommended for most users.

## Option 2: Install the Latest .Vsix File From the Apache Daffodil™ Extension for Visual Studio Code Release Page

The latest `.vsix` (the file extension used for VS Code extensions) file can also be downloaded from the Apache Daffodil™ Extension for Visual Studio Code [releases page](https://github.com/apache/daffodil-vscode/releases) and installed by either:

  * Using the command-line via `code --install-extension <path-to-downloaded-vsix-file>`; or
  * Use the "Extensions: Install from VSIX" command from within VS Code by opening the Command Palette (Mac = Command+Shift+P, Windows/Linux = Ctrl+Shift+P), and typing `vsix` to bring up the command and pointing it at the downloaded `.vsix` file.

# Introductory Guide

For beginners that are new to the extension, please read our [introductory guide](https://github.com/apache/daffodil-vscode/wiki/Introduction-to-Daffodil-VS-Code-Extension) to quicky get started using the extension.

# DFDL Schema Authoring Using Code Completion

## Set the Editor to "dfdl" mode

The extension will automatically detect files with the DFDL Schema extension `dfdl.xsd` and set the editor window to dfdl mode in the bottom right of the status bar. 

<img width="814" height="452" alt="image" src="https://github.com/user-attachments/assets/0a88da3f-693e-474c-b5ae-806693c44d6f" />

In the event automatic DFDL file detection doesn't work, one can manually select the editor to be in DFDL mode. This can be done by selecting the language mode in the bottom right of the status bar and then configuring file associations. 

<img width="550" height="157" alt="image" src="https://github.com/user-attachments/assets/d14f2125-eda5-4fb4-97ad-dc374b9cce13" />

<img width="684" height="170" alt="image" src="https://github.com/user-attachments/assets/fff75f62-0b4d-46f8-9262-639481585b60" />

## DFDL Schema Authoring Features

Auto-suggest is triggered using `CTRL + space` or typing the beginning characters of an item.  Typing one or more unique characters will further limit the results.

📝 **NOTE:** Intellisense is *context aware*, so there is no need to begin a block with `<`, just start typing the tag name, and code completion will automatically handle it as appropriate.

Code completion can be used to add a schema block, with just a couple of keystrokes. Code completion can make short work out of completing a DFDL Format Block, offering context-sensitive suggestions for attribute and element values.

The `>` or `/` characters close XML tags.  Use `tab` to select an item from the dropdown and to exit double quotes.

Code completion supports creating self-defined `dfdl:complextypes` and `dfdl:simpleTypes`.

The `tab` key completes an auto-complete item within an XML tag. After auto-complete is triggered, typing the initial character or characters will limit the suggestion results. Inside an XML tag a `space` or `carriage return` will trigger a list of context-sensitive attribute suggestions.


![image](https://user-images.githubusercontent.com/72815523/233675278-db394389-30b3-4925-aa70-3167fdcb6826.png)

Install the Apache Daffodil VS Code Extension from the VS Code Marketplace.

![image](https://user-images.githubusercontent.com/72815523/233675615-96ff35d2-16a3-487d-9c31-4d2dc50f31cb.png)

Open a schema file in the editor and set the language mode located in the bottom right corner to dfdl. 

![image](https://user-images.githubusercontent.com/72815523/233675776-91f00665-c274-45d6-b280-534dbf6df80c.png)

Click the language in the bottom right of the status bar or type Ctrl+Shift+p and enter 'language mode', then select dfdl from the list of available languages.

![image](https://user-images.githubusercontent.com/72815523/233676375-931f82ee-3ec3-4bac-8563-f6aa09d077d2.png)

Press ctrl+space in the empty editor window. The XML version declaration should appear as the only choice. Select that choice by pressing the enter key.

![image](https://user-images.githubusercontent.com/72815523/233676482-7fc8bb0d-b214-4697-910a-a67143c602d8.png)

Press ctrl+space again and the schema choice will show. Press enter to accept the schema choice.

![image](https://user-images.githubusercontent.com/72815523/233676701-aec092f3-34ed-42c9-bb4b-38f336d2f87e.png)

Select nul, or one of the other choices in the choice list. If you select nul for no namespace, you will need to backspace over the null character to remove it. If you want to type in a different namespace choice, remove null and type in your namespace choice followed by a colon ‘:’. 
If you select a namespace option here, it will be used throughout the schema as a namespace prefix to standard XML elements. The dfdl namespace prefix will automatically be added to dfdl elements.  After selecting or writing in a namespace option, press the tab key to move to the end of the schema tag block.

![image](https://user-images.githubusercontent.com/72815523/233676809-d4ca872e-ab47-4279-b90d-080d84f19493.png)

At the end of the schema tag block, you can type ‘>’ to auto-end the schema block. Intellisense will place the end tag character on the schema open tag block, create the schema closing tag, and position the cursor between the tags.

![image](https://user-images.githubusercontent.com/72815523/233676930-901b8369-5b06-42e3-a163-b409b43371c3.png)

Press ctrl+space to get a list of element type choices available within the schema tags. Select a choice and press enter.

![image](https://user-images.githubusercontent.com/72815523/233677182-d04a34aa-d767-4f5e-8aac-e9dac8bcafc3.png)

Attributes can be supplied in the sequence open tag. To get a list of attribute choices press space at the cursor position. Intellisense will open a menu that allows a selection of an attribute. If the attribute has predetermined choices a list of those will appear after the attribute is selected.

![image](https://user-images.githubusercontent.com/72815523/233677268-9a3cdd48-f34c-4f9c-9398-a19ae58e610f.png)

The separator attribute doesn’t have a specific list of choices. The comma was manually entered to provide a value to the field. Press tab to exit the double quotes. The cursor will be positioned immediately after the ending double quote.

![image](https://user-images.githubusercontent.com/72815523/233677348-25dd34e1-5dad-4598-ac64-be2a00ece488.png)

Type space again to choose another attribute, or type / to create a self-closing tag. After typing a slash to close the tag, the cursor will be positioned at the end of the tag. Press enter to continue on the next line.

![image](https://user-images.githubusercontent.com/72815523/233677447-16fdd7c2-e219-4e4f-b2f4-1d73c93f2a5b.png)

Press ctrtl+space to get a list of element choices.

![image](https://user-images.githubusercontent.com/72815523/233677530-0dcb823e-00e5-4faa-b46e-d3aecd63daf0.png)

A tag can also be closed by typing ‘>’ at the cursor position after the tag.

![image](https://user-images.githubusercontent.com/72815523/233677621-7165170c-b519-4c5d-a863-4c46311a9b14.png)

Closing a tag with a ‘>’ will normally result in a closing tag on a new line and the cursor positioned between the two tags. (If an open tag is split over multiple lines, the closing tag is not moved to the next line. This behavior can be changed based on community input).

![image](https://user-images.githubusercontent.com/72815523/233677700-6a991a1c-cdcc-4e49-b858-fd4050b8d6e1.png)

Press ctrl+space on the empty line to get a list of element choices available between tags.

![image](https://user-images.githubusercontent.com/72815523/233677788-b2b4a70a-9a21-4325-ab54-d3d03d7bcbec.png)

Select a choice by pressing enter. In this example the element tag with the attribute name was selected and a value for name entered. Press tab to exit the double quotes after entering a name value. The name attribute doesn’t have a specific list of choices.

![image](https://user-images.githubusercontent.com/72815523/233677861-355ba812-13e0-4fc9-b69b-2ddc9174ad34.png)

Type ctrl+space to get a list of attribute choices for the element tag.

![image](https://user-images.githubusercontent.com/72815523/233677953-c18457ca-fabd-4db5-9a3f-7939dcb20fc6.png)

Selecting an attribute that has predetermined choices will supply a list of those choice. Select an item from the list and press enter. End the tag with ‘>’ to get a closing tag on a new line with the cursor positioned between the tags.

![image](https://user-images.githubusercontent.com/72815523/233678044-36d10937-190c-4a18-89b6-e3f324478ba0.png)

On the new line press ctrl+space to get a list of element choices for the element tag. 

![image](https://user-images.githubusercontent.com/72815523/233678136-d666f8f1-1144-4bfa-ae1d-f66cc364a5c9.png)

Select a choice and press ctrl+space to get list of choices for the selected annotation tag set.

![image](https://user-images.githubusercontent.com/72815523/233678219-84bfd78f-807e-42d4-8c18-e7a38437f86d.png)

Select a choice and press ctrl+space to supply a list of choices available in the appinfo tag set.

![image](https://user-images.githubusercontent.com/72815523/233678327-a3187b07-40cc-4d5d-97ec-3d467595f611.png)

Select a choice by pressing enter.

![image](https://user-images.githubusercontent.com/72815523/233678437-c70f43d6-3c6b-49d1-a42f-a3571353555a.png)

The discriminator test dfdl attribute doesn’t have a specific list of choices. Press tab to exit the double quotes. The cursor will be positioned immediately after the ending double quote.

![image](https://user-images.githubusercontent.com/72815523/233679069-cc5973d3-06cd-4a41-994a-2c8ccb3a7a3f.png)

To add additional attributes to an existing element tag, position the cursor within the opening tag, press ctrl+space, or space to get a list of attribute choices for that tag.

![image](https://user-images.githubusercontent.com/72815523/233679162-37b78d10-10dc-4316-86d1-1460d760e58d.png)

Adding a new line anywhere in the schema and pressing ctrl+space will provide a list of choices available between the tags at the current position.

![image](https://user-images.githubusercontent.com/72815523/233679238-443cc4d2-c0a6-45df-87b3-8ed5db3b185a.png)

If a closing tag is deleted or missing, type ‘>’ to re-add the closing tag at the cursor position.

![image](https://user-images.githubusercontent.com/72815523/233679358-b873ebde-b8f4-4715-a259-481dbbeea175.png)

The closing tag will be re-added and cursor will be placed at the end of the line.

XPath expressions can be code-completed.

# Debugging a DFDL Schema Using the Apache Daffodil™ Extension for Visual Studio Code’s Bundled Daffodil Data Parse Debugger

## Schema Compile and Parser Cache Reuse

The extension supports a compile-first workflow similar to many language extensions.

### Compile Schema Command

Use the `Daffodil Debug: Compile Schema` command to compile a `.dfdl.xsd` schema before launching debug. You can run this command from:

- Command Palette
- Command Explorer (`DFDL Command Panel`)
- Schema file context actions

This command validates the schema and writes a serialized parser artifact.

### Debug Reuse Behavior

During debug launch, if `validateSchemaBeforeDebug` (`Validate Schema Before Debug` in launch configuration) is enabled, the extension checks for a previously compiled parser cache entry and reuses it when inputs are unchanged. If the cache is missing or stale, it recompiles and refreshes the cache.

The cache key includes:

- Normalized schema path
- Schema last-modified timestamp and file size
- Root name and root namespace
- Tunables
- External variables
- Extension/backend build version

### Cache Location and Platform Notes

The cache is stored in an OS temp-directory subfolder:

- `.../daffodil-vscode/saved-parsers/<hash>.bin`

This location is cross-platform (Windows, Linux, and macOS), and the cache is retained until temp cleanup occurs or a failed compile removes it. If the temp directory is cleaned, run `Compile Schema` again or launch debug to regenerate the cache artifact.

### Log Messages

Backend logs indicate cache behavior during launch, for example:

- `Loaded cached parser from ...`
- `No usable cached parser found at ...; compiling fresh`
- `Failed to load cached parser from ...; recompiling`
- `Compiling schema and saving parser cache at ...`

## Debug Configuration

Debugging a DFDL Schema needs both the DFDL Schema to use and a data file to parse. Instead of having to select the DFDL Schema and the data file each time from a file picker, a "launch configuration" can be created, which is a JSON description of the debugging session.

To create the launch profile:

1. Before proceeding to the next steps, ensure you have opened a desired working directory. Select `File -> Open Folder` from the VS Code menu bar. This will allow you to select a desired working directory. 

2. Select `Run -> Open Configurations` from the VS Code menu bar. This will load a `launch.json` file into the editor. There may be existing `configurations`, or it may be empty.

3. Press `Add Configuration...` and select the `Daffodil Debug - Launch` option.

Once the `launch.json` file has been created it will look something like this

```json
{
  "type": "dfdl",
  "request": "launch",
  "name": "Ask for file name",
  "program": "${command:AskForProgramName}",
  "stopOnEntry": true,
  "data": "${command:AskForDataName}",
  "infosetOutput": {
    "type": "file",
    "path": "${workspaceFolder}/infoset.xml"
  },
  "debugServer": 4711,
  "openDataEditor": false,
  "dataEditor": {
    "port": 9000,
    "logging": {
      "file": "",
      "level": "info"
    }
  }
}
```

This default configuration will prompt the user to select the DFDL Schema and data files.  If desired, the "program" and "data" elements can be mapped to the user's files to avoid being prompted each time.

When debugging with `"infosetFormat": "json"`, intermediate infoset snapshots omit simple elements until their values have been parsed. The final JSON output is unaffected.

📝 Note: Use `${workspaceFolder}` for files in the VS Code workspace and use absolute paths for files outside the workspace.

```json
{
  "type": "dfdl",
  "request": "launch",
  "name": "DFDL parse: My Data",
  "program": "${workspaceFolder}/schema.dfdl.xsd",
  "stopOnEntry": true,
  "data": "/path/to/my/data",
  "infosetOutput": {
    "type": "file",
    "path": "${workspaceFolder}/infoset.xml"
  },
  "debugServer": 4711,
  "openDataEditor": true,
  "dataEditor": {
    "port": 9000,
    "logging": {
      "file": "",
      "level": "info"
    }
  }
}
```

Set `openDataEditor` to `true` to open the Data Editor when the debug session starts. The `dataEditor` settings configure the Ωedit server port and Data Editor logging. Leave `logging.file` empty to use the default OS app-data/XDG log location, or set it to a specific log file path. For the Ωedit server, `logging.level` accepts `trace`, `debug`, `info`, `warn`, `warning`, `error`, `fatal`, `critical`, and `none` (`none` disables logging). The launch config wizard also exposes these settings as **Open Data Editor**, **omega-edit Port**, **Log File**, and **Log Level**.

## Dropdown for Log Level
A dropdown list has been added in the launch config wizard under Log Level settings. There are four different options to select including DEBUG, INFO, WARNING, ERROR, and CRITICAL.

* Debug - A log level used for events considered to be useful during software debugging when more granular information is needed
* Info - An event happened, the event is purely informative and can be ignored during normal operations
* Warning - Unexpected behavior, but key features still works
* Error - One or more functionalities not working as expected
* Critical - Key feature not working, preventing whole program from working

![image](https://github.com/user-attachments/assets/baefb26f-3441-4088-8f36-ed35961d2a30)

Referenced Links:
* https://sematext.com/blog/logging-levels/
* https://www.crowdstrike.com/en-us/cybersecurity-101/next-gen-siem/logging-levels/

## Variable Configuration

Variables are configured using **Key** and **Value** fields in the launch configuration wizard.

- **Key**: The variable name  
- **Value**: The value assigned to the variable  

Use the **“+ Add Variable”** button to add additional entries. Each row can be removed using the **“X”** button.

<img width="790" height="186" alt="variables_gui" src="https://github.com/user-attachments/assets/0bd03842-4fe9-41e9-985b-272c0a80e48d" />

<img width="470" height="152" alt="variables_launchjson" src="https://github.com/user-attachments/assets/09ce477c-1026-4d6c-9922-a31459e7b0e1" />

## Tunable Configuration

Tunables are configured using **Key** and **Value** fields in the launch configuration wizard.

- **Key**: The tunable name  
- **Value**: The value assigned to the tunable  

Use the **“+ Add Tunable”** button to add additional entries. Each row can be removed using the **“X”** button.

Tunables are case sensitive, and only allowed tunables will be allowed to be saved in the wizard.

Tunables control runtime behavior and performance characteristics. Most tunables have default values, so you only need to specify a value if you want to override them.

<img width="790" height="176" alt="tunables_gui" src="https://github.com/user-attachments/assets/f78d5471-bfff-4cfb-b6cf-62c787a8e31b" />

<img width="360" height="177" alt="tunables_launchjson" src="https://github.com/user-attachments/assets/0d70044d-d04c-4f47-958c-175c6e67f3f9" />

### List of allowed Tunables

In order to prevent unexpected tunables from being ran, there is a list of allowed tunables at `constants/tunables.json` which contains all valid tunables. Tunables are case sensitive and the values type must match what is expected. For example boolean values will only allow true or false. If a invalid tunable is saved in the `launch.json` , when you attempt to run daffodil you will encounter a error saying `Cancel` or `Ignore invalid tunable`. Cancel will send you back where you fix the error, and Ignore invalid tunable runs daffodil but does not register the invalid tunable. The tunable will stay in your launch.json however. The tunables.json file will be updated as new tunables are added and removed.

The validation for tunable values is reasonably loose to allow for possibly unknown tunables to be applied. For example suppressSchemaDefinitionWarnings documentation didn't explicitly list all the possible values, but unqualifiedPathStepPolicy explicitly stated the allowed values so only those values are allowing.

<img width="914" height="718" alt="image" src="https://github.com/user-attachments/assets/22b24b29-de7e-4ec9-b012-85fe8f1bb54c" />


### Reference
- https://daffodil.apache.org/tunables/

## Root element and namespace auto suggestions/finding
In the launch.json file, there's a new suggestion mode that gives you suggestions to fill in for the rootname. If you specify the specific schema path, and then save the file, and reopen it. Go to rootname and delete whatever value is set-- it will show you various suggestions.

![auto-suggestion](https://github.com/user-attachments/assets/87bc8f11-4e6d-4410-979d-5e27bcdb4c7e)

## Launch a DFDL Parse Debugging Session

Using the launch profile above a `DFDL parse: My Data` menu item at the top of the `Run and Debug` pane (Command-Shift-D) will display. Then press the `play` button to start the debugging session.

If `openDataEditor` is enabled, the Data Editor opens the configured input data file at the start of the debug session. For a DFDL debug session, that file comes from the debug launch target, so the Data Editor does not prompt for a separate file selection.

In the Terminal, log output from the DFDL debugger backend service will display.  If something is not working as expected, check the output in this Terminal window for hints.

The DFDL Schema file will also be loaded in VS Code and there should be a visible marking at the beginning where the debugger has paused upon entry to the debugging session. Control the debugger using the available VS Code debugger controls such as `setting breakpoints`, `removing breakpoints`, `continue`, `step over`, `step into`, and `step out`.

## Other Options for Launching a DFDL Parse Debugging Session

* **Option 1:**
  * Open the DFDL Schema file to debug
  * From inside the file open the Command Palette (Mac = Command+Shift+P, Windows/Linux = Ctrl+Shift+P)
  * Once the command Palette is opened start typing `Daffodil Debug:`
    * Option 1 = `Daffodil Debug: Debug File` - This will allow the user to fully step through the DFDL Schema.  Once fully completed, it will produce an infoset to a file named `SCHEMA-infoset.xml` which it then opens as well.
    * Option 2 = `Daffodil Debug: Run File` - This will run the DFDL Schema, producing the infoset to a file named `SCHEMA-infoset.xml`.

* **Option 2:**
  * Open the schema file to debug
  * Click the play button in the top right, two options will be provided:
    * Option 1 = `Debug File` - This will allow the user to fully step through the schema (WIP).  Once fully completed, it will produce an infoset to a file named `SCHEMA-infoset.xml` which it then opens as well.
    * Option 2 = `Run File` - This will run the DFDL Schema, producing the infoset to a file named `SCHEMA-infoset.xml` which it then opens as well.

## Debug Execution
Once you start the debug operation, a small panel opens near the top of the screen that provides icons/buttons to control the execution of the Daffodil parser. These buttons control parsing operations in the same manner that the IDE controls execution of software being developed or debugged.
<img width="156" height="28" alt="image" src="https://github.com/user-attachments/assets/c5beac92-5278-49f4-a3e4-05ee6ea60a55" />
From left to right, the icons indicate the following functions: Continue, Step Over, Step Into, Step Out, Restart, Stop.
* The Continue button will trigger execution until completion unless it encounters an enabled breakpoint.
* The Step Over button will process the entire next element, then pause (unless a breakpoint is encountered), similar to calling a software subroutine and stopping upon return from that subroutine.
* The Step Into button is similar to going into a subroutine and pausing immediately.
* The Step Out button will parse the remainder of the current element and then pause, similar to continuing a subroutine and halting upon the return from that routine.
* The Restart button will stop the current execution and begin again from the beginning.
* The Stop button will immediately terminate and abort all processing.

When the Data Editor is open during a debug session, it tracks the parser location in the input data. As the debugger pauses on entry, steps through the schema, or stops at breakpoints, the Data Editor highlights the corresponding byte position so the schema, infoset, and input data can be compared together.

<details>
<summary>Debug Control Examples</summary>
If you were parsing a JPEG file and reached the APP0 Marker, your temporary infoset file would look like this:
<img width="496" height="75" alt="image" src="https://github.com/user-attachments/assets/1c05af7d-2637-48ac-b922-74739191ca99" />
From this point, if you clicked the Step Over button, the entire APP0 element would be parsed and parsing would then pause.
<img width="344" height="292" alt="image" src="https://github.com/user-attachments/assets/2d388c1c-de38-4c6d-8bfc-24c69db2e8ab" />
If, instead, you clicked the Step Into button, you would be looking at the first element inside the APP0:
<img width="187" height="96" alt="image" src="https://github.com/user-attachments/assets/99929037-b282-45ca-888e-d5f299e58acb" />
A couple more clicks of Step Into button would show more of the elements within the APP0:
<img width="351" height="151" alt="image" src="https://github.com/user-attachments/assets/2e42b86e-3f3d-4beb-ba49-f8f1095bd4eb" />
At this point, you could decide you didn't need to step through the rest of the APP0 and click the Step Out button -- causing execution to continue until the APP0 is complete, at which point the execution would again pause:
<img width="352" height="302" alt="image" src="https://github.com/user-attachments/assets/bc45d84a-20e2-4c31-9d15-9c6eb4b8bc4c" />

**Note:** If you click on the Step Over button or the Step Out button, where execution stops if you have the **Stop On Entry** option enabled (and no breakpoint is encountered), the entire contents of the data file will be parsed without any additional pauses.
  
</details>

## Setting Breakpoints in the schema
If you want to be able to set breakpoints in the schema file, make sure that the language mode is set to DFDL. If not, it will not allow you to set breakpoints in the file. To change the language mode, click on the language on the bottom right where DFDL is, and the command palette will allow you to select various languages. 

![{2559195A-206E-4051-97DD-630850F0A4DC}](https://github.com/user-attachments/assets/6eaeecaa-1f16-4cd8-b6d7-c60cd01a2838)

## Debugging Expressions
The [dfdlx:trace](https://daffodil.apache.org/dfdl-extensions/#dfdlxtracevalue-label) function is an extension to the dfdl specification implemented by Daffodil. This function allows users to output runtime values similarly to adding printf functions in C code. **This is currently the only way to debug DFDL expressions.**  These output values are placed into the log file specified for the dfdlDebugger in the launch.json configuration and can also be found in the output directed into the debugger's terminal window.

Note that when the desired trace value is static, the user currently needs to make some change to the schema to force it to be recompiled for each run/parse in order for the trace value to be output to the log.

## Custom DFDL Debugger Views

### Infoset Tools

Find the infoset tools from the command menu (Mac = Command+Shift+P, Windows/Linux = Ctrl+Shift+P)

### Inputstream Hex Viewer

Find the hex view from the command menu (Mac = Command+Shift+P, Windows/Linux = Ctrl+Shift+P)

# DFDL Command Panel
Enhanced Debugging in Visual Studio Code (VS Code) by developing a dedicated command panel for DFDL. Now, all debugging-related commands are conveniently grouped in one place, making them easier to find and use. This command panel dynamically updates to only show relevant commands based on the current debug mode and can be quickly executed using a play button.

![{D03B1D68-20CC-4F42-901F-0728C8137038}](https://github.com/user-attachments/assets/52165b90-3dd5-495b-8b86-bd15b4f960a1)

Commands will only appear on this panel if they are valid in the current context. Below is a table showing when these commands are enabled. The bottom section in the first screenshot describes the keywords used by the extension to dynamically figure out whether to enable a command. Splitting them into two screenshots to prevent distortion.

<img width="1058" height="256" alt="image" src="https://github.com/user-attachments/assets/6fffdff1-fa93-44cd-bd50-178abb79023d" />

<img width="652" height="97" alt="image" src="https://github.com/user-attachments/assets/9d2e7b55-d9c8-44b8-9017-d6652f5c3562" />


# TDML Support
When uploading files to the mailing list, it may be easier to upload a zip file containing a TDML file, the DFDL Schema file, the input data file, and, optionally, the infoset file. Sending this file to the mailing list will allow other users to unpack your zip file and run your test case. It becomes even easier if you have multiple test cases.
The TDML file has been enhanced with an envrionment section which records the versions of the software utilized. The includes:
* VSCode version
* VSCode Daffodil extension version
* Daffodil version
* Operating system
* Operating system version

This information can be required in order to duplicate behavior. The Extension has been updated so that when executing a TDML test, it will attempt to utilize the Daffodil version specified in the testcase. If specified version is unavailable, it will provide a warning message and proceed using the systems default version instead.

To Generate a TDML file, use similar steps for Launching a DFDL Parse Debugging Session:
* Open the DFDL Schema file
* From inside the file, open the Command Palette (Mac = Command+Shift+P, Windows/Linux = Ctrl+Shift+P)
* Once the Command Palette is opened, select the `Daffodil Debug: Generate TDML` command
* From there, you will be asked to provide the input data file, the TDML test case name, and the location/name for the TDML file.

<details>
<summary>Visual steps to generate a TDML file</summary>

Set the TDML Action to generate and give a TDML Test Case Name.

<img width="393" height="174" alt="image" src="https://github.com/user-attachments/assets/0ea0ba72-5193-45a7-8ab6-2a533d2cff70" />

Run the debug extension and choose a DFDL schema and data file. Make sure the language mode is DFDL.

<img width="263" height="41" alt="image" src="https://github.com/user-attachments/assets/e82c52a4-908e-4d49-a83a-e1d6ba2fb5ad" />

Press the continue button to produce the infoset.

![tdml-produce-infoset](https://github.com/apache/daffodil-vscode/assets/72815523/ac864cd6-0476-4f1e-a1cf-4e819b92e7d5)

When the infoset generates, a temporary TDML schema file will generate.

![tdml-generate-temp](https://github.com/apache/daffodil-vscode/assets/72815523/13d530bb-f630-460b-8050-558d9bb587df)

</details>

Once the Daffodil Parse has finished, an infoset and a temporary TDML schema file will be created. The TDML file contains relative paths to the DFDL Schema file, input data file, and infoset file. When creating an archive for these files, preserve the directory structure in the archive.

<details>
<summary>Notes regarding the temporary TDML schema file</summary>

The temporary TDML schema will be generated in your operation system's temp directory as `generatedTDML.tdml`. On Windows, `generatedTDML.tdml` will be in `C:\Users\USERNAME\AppData\Local\Temp` folder. Note that this value will be hardcoded for the immediate future because of how Append/Create interact with the generated TDML file.

![image](https://github.com/user-attachments/assets/971ce4c7-ce2e-4be6-8bf6-1f88b82af1af)

For copying the TDML file and appending TDML test case(s) as described below, the extension uses the latest version of `generatedTDML.tdml` for the operations. Regenerating the TDML schema updates the temporary TDML schema. This also means that `generatedTDML.tdml` must already exist in your system's temp directory to work properly. Otherwise, an error message will be displayed. 

![Append TDML error message example](https://github.com/user-attachments/assets/6fa61120-5e97-4d35-8be1-25f8cf1ca11e)

</details>

<details>
<summary>Visual steps to copy the temporary TDML file to your project.</summary>

Click on command view tab.  Click “Create TDML File” in the command view.  
![tdml-copy](https://github.com/user-attachments/assets/87f6063f-a42b-4746-b3c9-4531a3504d07)

Enter a name for the TDML file, click “Save TDML File.  
![tdml-save](https://github.com/apache/daffodil-vscode/assets/72815523/89408741-e28e-459c-bf98-a9ca373230cf)

Close the DFDL schema in the editor window.  Click the explore tab to verify file is in project folder.  
![tdml-explore-view](https://github.com/apache/daffodil-vscode/assets/72815523/850b7203-8ef6-465e-80a3-f79ea518f263)
</details>

To Append a new test case to an existing TDML file, use similar steps for Generating a TDML file:
* Open a TDML file in a tdml text editor
* From inside the file, Change the test case name and save the file
* Open the command view, select Append TDML
* The Append option will append the TDML from the temp directory to the currently open TDML if the two files are different

<details>
<summary>Visual steps to append to a TDML file</summary>

To append to the existing TDML file, open the TDML file and click the button in the upper right corner to open in a text editor.  
![TDML-open-text](https://github.com/apache/daffodil-vscode/assets/72815523/1da7930e-7967-41c9-a5c4-7b79f004f7c4)

Change the test case name and save the file.
![TDML-change-case-name](https://github.com/apache/daffodil-vscode/assets/72815523/dbf12109-c0e3-43c8-80e4-7ac235d3f9c3)

Select append from the TDML from the command view.
![TDML-append](https://github.com/apache/daffodil-vscode/assets/72815523/03554254-6d83-4974-ae4f-5f1844a73dfe)

The original default test case from the temp directory will be appended to the saved TDML file with the renamed new test case.
![TDML-appended](https://github.com/apache/daffodil-vscode/assets/72815523/ab3b4983-cc0d-46a4-b2cd-dc1c50afaa00)

</details>

### Zipping the TDML file & associated files

To generate a compressed archive of the TDML test cases, you simply need to have the TDML file opened (and in the active tab) in either the TDML editor or a text editor. Then, you can open the command palette and find the "Zip TDML file" command and execute it.
The system will automatically collect the appropriate files: first the TDML file itself, then the files specified by the test case(s) in the file. Each test case will have its associated schema, data, and infoset files placed into a folder with the name of the test case. The TDML file contents will be automatically edited to show the updated location of these files. 

The zip file created will be in the same location as the TDML file and will have the same name as the TDML file with the added extension ".zip". This file can then be transmitted to other users.

If the execution of the test case contained an error or failed to complete parsing for any reason, the associated infoset will be a zero length file.

**Note:** The TDML function does not currently support other, local, schema files included into a primary or base schema. Further development will be required to scan the primary schema file to identify these types of files so that they are included into the TDML file and any zipped archive created for that TDML file.

When running a zip archive created by another user, extract the archive into your workspace folder. If there is an infoset in the zip archive that you wish to compare with your infoset, make sure that the infoset from the zip archive is not located at the same place as the default infoset for the Daffodil Parse that will be run when executing a test case from the TDML file. This is because the Daffodil Parse run by executing the TDML test case uses the default location for its infoset and will overwrite anything that already exists there.

To Execute a test case from a TDML file, use the following steps: 
* Open a TDML file in a text editor
* From inside the file, open the Command View
* Once the Command View is opened, select the `Execute TDML` command
* The DFDL schema and a new infoset will utilize the values from the TDML file.

<details>
<summary>Visual steps to execute a TDML file</summary>

<details>
<summary>Method 1: Inside a TDML file</summary>
Click on the explore tab to display the file view. Select a TDML file. 
![tdml-explore-view](https://github.com/apache/daffodil-vscode/assets/72815523/652a3e45-fcf8-4dca-b206-32cd8d40b40e)

After the TDML file opens, select the “Execute TDML” option from the command view.
![tdml-execute](https://github.com/apache/daffodil-vscode/assets/72815523/b1b82a81-6866-44c4-b89b-4d1c235c87a5)

The DFDL schema and a new infoset will utilize the values from the TDML file. 
![tdml-execute-results](https://github.com/apache/daffodil-vscode/assets/72815523/a85b2ce5-5e27-42aa-ad23-0c35f1356759)
</details>

<details>
<summary>Method 2: launch.json Configuration</summary>

Open the `launch.json` configuration wizard

<img width="606" height="63" alt="image" src="https://github.com/user-attachments/assets/e30452e6-dfd0-43a0-b980-87c4e0208c76" />

In your config, set the TDML action to `execute`, specify the TDML test case name and file path, and then save the config. Note: The TDML file path defaults to `${AskForValidatedTDMLPath}` which indicates that a file dialog will prompt you for the TDML file to perform execute on, but you can set it to a file path directly pointing to a specific TDML file.

<img width="380" height="230" alt="image" src="https://github.com/user-attachments/assets/178c9c9c-5851-45da-bfac-5e5354cbfa7a" />

Execute the configuration you created

<img width="456" height="68" alt="image" src="https://github.com/user-attachments/assets/254b0768-779c-4c1c-8c3b-a41c01e1bf2a" />

If you have `${AskForValidatedTDMLPath}` for the TDML file path, pick the TDML file you want to execute in the file prompt

<img width="935" height="688" alt="image" src="https://github.com/user-attachments/assets/e987c918-8a5d-406d-833c-b14447058435" />

Your TDML file and TDML test case should be executing

<img width="1096" height="714" alt="image" src="https://github.com/user-attachments/assets/9aa6c088-e171-4ac4-88fd-6d20a9ef9aeb" />

</details>

</details>

A Daffodil Parse will then be launched. The DFDL Schema file and input data file to be used are determined by the selected test case in the TDML file. Optionally, the infoset generated from this parse can be compared to an infoset included in the zip archive containing the TDML file.

# Data Editor

This version of the Apache Daffodil™ Extension for Visual Studio Code includes a new Data Editor.  To use the Data Editor, open the VS Code command palette and select `Daffodil Debug: Data Editor`.

<img width="800" height="166" alt="image" src="https://github.com/user-attachments/assets/f9877154-cfe4-48e4-9b56-e58919d1e7f2" />

A notification message will appear that informs where the Data Editor logged to. If problems occur, check this log file.

<img width="400" height="103" alt="image" src="https://github.com/user-attachments/assets/8b86e875-a4b6-4f56-94ae-aa11b5bdd9b5" />

Once the extension is connected to the server, the bottom left corner of the Data Editor shows the version of the Ωedit™ server powering the editor, and the port it's connected to.  Hovering over the filled circle shows the CPU load average, the memory usage of the server in bytes, the server session count, the server uptime measured in seconds, and the round-trip latency measured in milliseconds.

<img width="800" height="24" alt="image" src="https://github.com/user-attachments/assets/ab749aaa-c177-41e6-a40c-313a1862586f" />

After selecting a file to edit, there will be a table with controls at the top of the Data Editor.

<img width="800" height="101" alt="image" src="https://github.com/user-attachments/assets/f924546e-a581-4acb-9b68-824f8a401305" />

The first section of the table is called `File Metrics` and it contains the path of the file being edited, its initial size in bytes [`Disk Size`], the size as the file is being edited [`Computed Size`], and the detected Content Type.  When changes are committed, the `Save` button will become enabled, allowing the changes to be saved to the file.  The `Redo` and `Undo` buttons will redo and undo edit change transactions.  The `Revert All` button will revert all edit changes since the file was opened. The `Profile` button will open the `Data Profiler` and allow profiling of all or a portion of the edited file.

<img width="400" height="149" alt="image" src="https://github.com/user-attachments/assets/77b0aa5d-5fb5-42d2-a857-814ed91e3c70" />

The `Data Profiler` allows for byte frequency profiling of all or a section of the file starting at an editable start offset and ending at an editable end offset, or an editable length of bytes.  The offsets and lengths will use the chosen `Address Radix`.  The frequency scale can be either `Linear` or `Logrithmic`.  The graph can have either an `ASCII` overlay that appears behind the graph, or `None` for no overlay behind the graph.  Hover over the bars to see the byte frequency and value.  The frequency data can be downloaded as a Comma Separated Value (CSV) file using the `Profile as CSV` button.  Click anywhere outside the `Data Profiler` to close it.

📝 Note: The maximum length of bytes profiled in this version is capped at 10,000,000 (10M).

<img width="400" height="593" alt="image" src="https://github.com/user-attachments/assets/e645c3f8-abe7-48dc-a5dd-03d10361dd51" />

The second section of the table is called `Search`, and it allows for seeking a desired offset and searching of byte sequences in the given `Edit Encoding` in the edited file.  The `Seek` input box uses the selected `Address Radix` as the seek radix. If the `Edit Encoding` can be case-insensitive, a `Case Insensitive` toggle (located inside the `Search` input box) will be displayed allowing for that option to be enabled.  The found sequences can be examined using the `First`, `Prev`, `Next`, and `Last` buttons in this section.  The search can be canceled using the `Cancel` button.

<img width="800" height="247" alt="image" src="https://github.com/user-attachments/assets/f1268b69-a66d-4c43-9aed-e3623c8125e7" />

Found sequences can also be replaced in the given `Edit Encoding` by filling in a replacement sequence and clicking the `Replace...` button.

<img width="800" height="234" alt="image" src="https://github.com/user-attachments/assets/ad0fcb71-799f-40a8-b764-1b4a77275023" />

The third section of the table is called `Settings`, and it allows for setting the `Display Radix`, `Edit Encoding`, and `Editing` modes.

The `Display Radix` can be one of *Hexadecimal*, *Decimal*, *Octal*, or *Binary*, and will affect the bytes displayed in the `Physical` viewport.

The `Edit Encoding` can be one of *Hexadecimal*, *Binary*, *ASCII (7-Bit)*, *Latin-1 (8-bit)*, *UTF-8*, or *UTF-16LE* and will affect the selected bytes being edited in the `Edit` viewport. 

<img width="800" height="299" alt="image" src="https://github.com/user-attachments/assets/7dd63b25-a223-4d64-abda-b908050c0494" />

In `Single Byte Edit Mode`, individual bytes may be *deleted*, *inserted* (to the left or the right of the selected byte), and *overwritten* in the `Single Byte Edit Window` that appears when a byte in the `Physical` or `Logical` viewports is clicked.

Mouse over the buttons of the `Ephemeral Edit Window` to determine what each button does.  Mouse over the `Input Box` and it will show the byte offset position in the `Address Radix` selected radix.  Buttons will become enabled or disabled depending on whether there is valid input in the `Input Box`.  Values entered in the `Input Box` must match the format set by the byte `Display Radix` when editing bytes in the `Physical` viewport or be in *Latin-1 (8-bit ASCII)* format when editing bytes in the `Logical` viewport.

<img width="800" height="282" alt="image" src="https://github.com/user-attachments/assets/903c5ac6-51df-4cd0-a620-460c10ecdcac" />

When clicking on a single byte in either the `Physical` or `Logical` viewports, the `Data Inspector` will populate giving the value of the byte in Latin-1, and various integer formats for the selected endianness.  The `Data Inspector` will also show the byte offset position in the `Address Radix` selected radix. The values in the `Data Inspector` are editable by clicking on the value and entering a new value.

<img width="800" height="201" alt="image" src="https://github.com/user-attachments/assets/7cd48e4c-8471-4329-bbef-64bf38642212" />

In `Multiple Byte Edit Mode`, a segment of bytes is selected from either the `Physical` or `Logical` viewports, then the selected segment of bytes is edited in the `Edit` viewport using the selected `Edit Encoding`.

<img width="800" height="239" alt="image" src="https://github.com/user-attachments/assets/92730bf2-d41a-4536-af8c-8931210af230" />

Now changes are made in the selected `Edit Encoding`.

<img width="800" height="390" alt="image" src="https://github.com/user-attachments/assets/dd57edbc-1ef2-4ca8-aadc-714e9adc85a1" />

When valid changes have been made to the segment of bytes in the `Edit` viewport, the `Apply` button will become enabled.

<img width="800" height="427" alt="image" src="https://github.com/user-attachments/assets/765704aa-66cf-4c2d-a3de-b9a649f9832e" />

Once editing of the selected segment is completed and is valid, the `Apply` button is pressed, and the edited segment replaces the selected segment.  As with changes made in `Single Byte Mode`, changes in `Multiple Byte Edit Mode` are also applied as edit transactions that can be undone and redone.

<img width="800" height="430" alt="image" src="https://github.com/user-attachments/assets/82f94e79-716f-42e7-a8e8-75b3473b78f6" />

Byte addresses can be expressed in *hexadecimal*, *decimal*, or *octal*.  The selected `Address Radix` is also what is used entering an offset into the `Offset` input and for offsets and length in the `Data Profiler`. If an offset is entered in the `Offset` input and the `Address Radix` is changed, the offset will automatically be converted into the selected radix.

<img width="800" height="202" alt="image" src="https://github.com/user-attachments/assets/c34980fe-8196-4f2b-b322-5aaa628ffd56" />
<br/>
<img width="800" height="205" alt="image" src="https://github.com/user-attachments/assets/52255840-1dbd-4f9c-906f-86ce712a9e1a" />

The Data Editor supports light and dark modes.  The mode is determined by the VSCode theme.  If the VSCode theme is set to a light theme, the Data Editor will be in light mode.  If the VSCode theme is set to a dark theme, the Data Editor will be in dark mode.

<img width="800" height="126" alt="image" src="https://github.com/user-attachments/assets/c922becb-f8ff-4f2c-a26b-d0ed126fb573" />
<br/>
<img width="800" height="424" alt="image" src="https://github.com/user-attachments/assets/9928487e-7ad7-4646-9f05-6d17800fd6ab" />

## Navigation

The Data Editor can be navigated using the mouse or keyboard.

Clicking on the `File Progress Indicator Bar` will navigate to the position in the file that corresponds to the position clicked.

<img width="800" height="65" alt="image" src="https://github.com/user-attachments/assets/f52adf1a-8dc0-44ad-9b73-5d44ae82a74c" />


Below the `File Progress Indicator Bar` are a series of buttons that allow for navigating the file.  The `Home` button will take you to the beginning, the `Page Up` button will take you to the previous page, the `Page Down` button will take you to the next page, and the `End` button will take you to the end. The `Line Up` button will take you to the previous line, and the `Line Down` button will take you to the next line.

## Keyboard Shortcuts

The following keyboard shortcuts are available in the Data Editor:

For any input box, including the input box for `Single Byte Editing Mode`, `ENTER` will submit the input, and `ESC` will cancel the input.

When using `Single Byte Editing Mode`, `CTRL-ENTER` will insert a byte to the left of the selected byte, `SHIFT-ENTER` will insert a byte to the right of the selected byte, and `DELETE` will delete the selected byte.

When browsing the data in the `Physical` or `Logical` viewports, `Home` will take you to the top of the edited file, `End` will take you to the end of the edited file, `Page-Up` will give you the previous page of the edited file, `Page-Down` will give you the next page of the edited file, `Arrow-Up` will give you the previous line of the edited file, and `Arrow-Down` will give you the next line of the edited file. 

# Extension Settings

Settings for the Apache Daffodil™ Extension for Visual Studio Code can be modified in the VS Code Settings Editor under `Extensions->Apache Daffodil™ Extension for Visual Studio Code` or in the settings.json file. More information can be found at [User and workspace settings](https://code.visualstudio.com/docs/configure/settings). 

<img width="1077" height="603" alt="image" src="https://github.com/user-attachments/assets/e5efb357-a9c0-4bbc-918c-ebf5943b3e86" />

Changing settings here will change the default values when creating a new launch config. More information on the settings and a list of the default values can be found on the extension's marketplace page in VS Code under `Features->Settings`.

<img width="1074" height="597" alt="image" src="https://github.com/user-attachments/assets/8bad6ff3-d476-45ca-8b36-be7c646b0da7" />

# Known Issues in v1.6.0

## General Issues
* Some nightly tests are still failing intermittently due to GitHub runners. 
* TDML Zipping does not support nested/included schema files.
* TDML cannot handle files that are located on a different drive (Windows). For example, don't run off of C:, then use data or infoset files from D:
* dfdlx:trace support for static values currently works only when the schema file is compiled. This is related to the functionality of the underlying Daffodil [dfdlx:trace](https://issues.apache.org/jira/browse/DAFFODIL-3105) with saved parsers.

# Reporting Problems and Requesting New Features

If problems are encountered or new features are desired, create [a GitHub Issue](https://github.com/apache/daffodil-vscode/issues) and label the issue as appropriate. Be sure to include as much information as possible for us to fully understand the problem and/or suggestion. 

# Getting Help

If additional help or guidance on using Daffodil and its tooling is needed, please engage with the community on [mailing lists](https://daffodil.apache.org/community/) and/or review the [archives](https://lists.apache.org/list.html?users@daffodil.apache.org).

# Contributing

If you would like to contribute to the project, please look at [Development.md](https://github.com/apache/daffodil-vscode/blob/main/DEVELOPMENT.md) for instructions on how to get started.

# Additional Resources

* [Apache Daffodil™ Extension for Visual Studio Code Wiki](https://github.com/apache/daffodil-vscode/wiki)
* [Apache Daffodil Repository](https://github.com/apache/daffodil)

---
