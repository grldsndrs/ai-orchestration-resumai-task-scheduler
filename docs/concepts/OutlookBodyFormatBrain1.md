Key Points from the Word API
Word.Body → Represents the body of a document or Outlook item. Provides access to paragraphs, tables, lists, inline pictures, and formatting options.

Word.Range → Represents a contiguous area of text. Central for selecting, retrieving, and modifying content.

Word.Font → Controls text formatting (font name, size, color, bold, italic, etc.).

Word.Table / Word.Paragraph / Word.Lists → Allow structured insertion of content like tables, lists, and paragraphs.

Word.InlinePicture → Lets you insert and manipulate images within the body.

Word.ContentControl → Provides semantic structure (e.g., reusable fields, placeholders).

Word.Document → Top-level object giving access to the body, sections, properties, and save operations.

⚙️ How this applies to Outlook
Outlook items (emails, tasks, calendar notes) use a Word-based editor for the body field.

Any formatting or insertion capability available in Word’s API (tables, lists, pictures, font styling) is also available in Outlook’s body.

Developers can use Office Add-ins with the Word JavaScript API to programmatically insert or format content inside Outlook items.

✅ With these references, you can instruct an AI to apply Word API features judiciously when generating Outlook content — for example, using insertParagraph for structured text, insertTable for tabular data, or font properties for emphasis.


# SOURCE: https://learn.microsoft.com/en-us/javascript/api/word/word.body
---
Title: Word.Body class - Office Add-ins

URL Source: https://learn.microsoft.com/en-us/javascript/api/word/word.body

Published Time: Fri, 24 Apr 2026 03:13:55 GMT

Markdown Content:
Represents the body of a document or a section.

Extends

[content Controls](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-contentcontrols-member)Gets the collection of rich text content control objects in the body.
[context](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-context-member)The request context associated with the object. This connects the add-in's process to the Office host application's process.
[endnotes](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-endnotes-member)Gets the collection of endnotes in the body.
[fields](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-fields-member)Gets the collection of `Field` objects in the body.
[font](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-font-member)Gets the text format of the body. Use this to get and set font name, size, color, and other properties.
[footnotes](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-footnotes-member)Gets the collection of footnotes in the body.
[inline Pictures](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-inlinepictures-member)Gets the collection of `InlinePicture` objects in the body. The collection doesn't include floating images.
[lists](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-lists-member)Gets the collection of `List` objects in the body.
[paragraphs](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-paragraphs-member)Gets the collection of `Paragraph` objects in the body.
[parent Body](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-parentbody-member)Gets the parent body of the body. For example, a table cell body's parent body could be a header. Throws an `ItemNotFound` error if there isn't a parent body.
[parent Body OrNull Object](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-parentbodyornullobject-member)Gets the parent body of the body. For example, a table cell body's parent body could be a header. If there isn't a parent body, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[parent Content Control](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-parentcontentcontrol-member)Gets the content control that contains the body. Throws an `ItemNotFound` error if there isn't a parent content control.
[parent Content Control OrNull Object](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-parentcontentcontrolornullobject-member)Gets the content control that contains the body. If there isn't a parent content control, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[parent Section](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-parentsection-member)Gets the parent section of the body. Throws an `ItemNotFound` error if there isn't a parent section.
[parent Section OrNull Object](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-parentsectionornullobject-member)Gets the parent section of the body. If there isn't a parent section, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[shapes](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-shapes-member)Gets the collection of `Shape` objects in the body, including both inline and floating shapes. Currently, only the following shapes are supported: text boxes, geometric shapes, groups, pictures, and canvases.
[style](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-style-member)Specifies the style name for the body. Use this property for custom styles and localized style names. To use the built-in styles that are portable between locales, see the "styleBuiltIn" property.
[style Built In](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-stylebuiltin-member)Specifies the built-in style name for the body. Use this property for built-in styles that are portable between locales. To use custom styles or localized style names, see the "style" property.
[tables](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-tables-member)Gets the collection of `Table` objects in the body.
[text](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-text-member)Gets the text of the body. Use the `insertText` method to insert text.
[type](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-type-member)Gets the type of the body. The type can be `mainDoc`, `section`, `header`, `footer`, or `tableCell`. Additional types `footnote`, `endnote`, and `noteItem` are supported in WordApi 1.5 and later.

[clear()](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-clear-member(1))Clears the contents of the `Body` object. The user can perform the undo operation on the cleared content.
[get Comments()](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-getcomments-member(1))Gets comments associated with the body.
[get Content Controls(options)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-getcontentcontrols-member(1))Gets the currently supported content controls in the body.
[get Html()](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-gethtml-member(1))Gets an HTML representation of the `Body` object. When rendered in a web page or HTML viewer, the formatting will be a close, but not exact, match for of the formatting of the document. This method doesn't return the exact same HTML for the same document on different platforms (Windows, Mac, Word on the web, etc.). If you need exact fidelity, or consistency across platforms, use `Body.getOoxml()` and convert the returned XML to HTML.
[get Ooxml()](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-getooxml-member(1))Gets the OOXML (Office Open XML) representation of the `Body` object.
[get Range(range Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-getrange-member(1))Gets the whole body, or the starting or ending point of the body, as a range.
[get Reviewed Text(change Tracking Version)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-getreviewedtext-member(1))Gets reviewed text based on ChangeTrackingVersion selection.
[get Reviewed Text(change Tracking Version)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-getreviewedtext-member(2))Gets reviewed text based on ChangeTrackingVersion selection.
[get Tracked Changes()](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-gettrackedchanges-member(1))Gets the collection of the `TrackedChange` objects in the body.
[insert Break(break Type, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-insertbreak-member(1))Inserts a break at the specified location in the main document.
[insert Content Control(content Control Type)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-insertcontentcontrol-member(1))Wraps the `Body` object with a content control.
[insert File From Base64(base64File, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-insertfilefrombase64-member(1))Inserts a document into the body at the specified location.
[insert Html(html, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-inserthtml-member(1))Inserts HTML at the specified location.
[insert Inline Picture From Base64(base64Encoded Image, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-insertinlinepicturefrombase64-member(1))Inserts a picture into the body at the specified location.
[insert Ooxml(ooxml, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-insertooxml-member(1))Inserts OOXML at the specified location.
[insert Paragraph(paragraph Text, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-insertparagraph-member(1))Inserts a paragraph at the specified location.
[insert Table(row Count, column Count, insert Location, values)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-inserttable-member(1))Inserts a table with the specified number of rows and columns.
[insert Text(text, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-inserttext-member(1))Inserts text into the body at the specified location.
[load(options)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-load-member(1))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[load(property Names)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-load-member(2))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[load(property Names And Paths)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-load-member(3))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[search(search Text, search Options)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-search-member(1))Performs a search with the specified search options on the scope of the `Body` object. The search results are a collection of `Range` objects.
[select(selection Mode)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-select-member(1))Selects the body and navigates the Word UI to it.
[select(selection Mode)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-select-member(2))Selects the body and navigates the Word UI to it.
[set(properties, options)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-set-member(1))Sets multiple properties of an object at the same time. You can pass either a plain object with the appropriate properties, or another API object of the same type.
[set(properties)](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-set-member(2))Sets multiple properties on the object at the same time, based on an existing loaded object.
[toJSON()](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-tojson-member(1))Overrides the JavaScript `toJSON()` method in order to provide more useful output when an API object is passed to `JSON.stringify()`. (`JSON.stringify`, in turn, calls the `toJSON` method of the object that's passed to it.) Whereas the original `Word.Body` object is an API object, the `toJSON` method returns a plain JavaScript object (typed as `Word.Interfaces.BodyData`) that contains shallow copies of any loaded child properties from the original object.
[track()](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-track-member(1))Track the object for automatic adjustment based on surrounding changes in the document. This call is a shorthand for [context.trackedObjects.add(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). If you're using this object across `.sync` calls and outside the sequential execution of a ".run" batch, and get an "InvalidObjectPath" error when setting a property or invoking a method on the object, you need to add the object to the tracked object collection when the object was first created. If this object is part of a collection, you should also track the parent collection.
[untrack()](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-untrack-member(1))Release the memory associated with this object, if it has previously been tracked. This call is shorthand for [context.trackedObjects.remove(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). Having many tracked objects slows down the host application, so please remember to free any objects you add, once you're done using them. You'll need to call `context.sync()` before the memory release takes effect.

[on Comment Added](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-oncommentadded-member)Occurs when new comments are added.
[on Comment Changed](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-oncommentchanged-member)Occurs when a comment or its reply is changed.
[on Comment Deleted](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-oncommentdeleted-member)Occurs when comments are deleted.
[on Comment Deselected](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-oncommentdeselected-member)Occurs when a comment is deselected.
[on Comment Selected](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-oncommentselected-member)Occurs when a comment is selected.

Gets the collection of rich text content control objects in the body.

`readonly contentControls: Word.ContentControlCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

The request context associated with the object. This connects the add-in's process to the Office host application's process.

`context: RequestContext;`
#### Property Value

Gets the collection of endnotes in the body.

`readonly endnotes: Word.NoteItemCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of `Field` objects in the body.

`readonly fields: Word.FieldCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-fields.yaml

// Gets all fields in the document body.
await Word.run(async (context) => {
  const fields: Word.FieldCollection = context.document.body.fields.load("items");

  await context.sync();

  if (fields.items.length === 0) {
    console.log("No fields in this document.");
  } else {
    fields.load(["code", "result"]);
    await context.sync();

    for (let i = 0; i < fields.items.length; i++) {
      console.log(`Field ${i + 1}'s code: ${fields.items[i].code}`, `Field ${i + 1}'s result: ${JSON.stringify(fields.items[i].result)}`);
    }
  }
});
```

Gets the text format of the body. Use this to get and set font name, size, color, and other properties.

`readonly font: Word.Font;`
#### Property Value

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-body.yaml

// Gets the style and the font size, font name, and font color properties on the body object.
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
  // Create a proxy object for the document body.
  const body: Word.Body = context.document.body;

  // Queue a command to load font and style information for the document body.
  body.load("font/size, font/name, font/color, style");

  // Synchronize the document state by executing the queued commands, and return a promise to indicate task completion.
  await context.sync();

  // Show font-related property values on the body object.
  const results =
    "Font size: " +
    body.font.size +
    "; Font name: " +
    body.font.name +
    "; Font color: " +
    body.font.color +
    "; Body style: " +
    body.style;

  console.log(results);
});
```

Gets the collection of footnotes in the body.

`readonly footnotes: Word.NoteItemCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-footnotes.yaml

// Gets the footnotes in the document body.
await Word.run(async (context) => {
  const footnotes: Word.NoteItemCollection = context.document.body.footnotes;
  footnotes.load("length");
  await context.sync();

  console.log("Number of footnotes in the document body: " + footnotes.items.length);
});
```

Gets the collection of `InlinePicture` objects in the body. The collection doesn't include floating images.

`readonly inlinePictures: Word.InlinePictureCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/15-images/insert-and-get-pictures.yaml

// Gets the first image in the document.
await Word.run(async (context) => {
  const firstPicture: Word.InlinePicture = context.document.body.inlinePictures.getFirst();
  firstPicture.load("width, height, imageFormat");

  await context.sync();
  console.log(`Image dimensions: ${firstPicture.width} x ${firstPicture.height}`, `Image format: ${firstPicture.imageFormat}`);
  // Get the image encoded as Base64.
  const base64 = firstPicture.getBase64ImageSrc();

  await context.sync();
  console.log(base64.value);
});
```

Gets the collection of `List` objects in the body.

`readonly lists: Word.ListCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/20-lists/organize-list.yaml

// Gets information about the first list in the document.
await Word.run(async (context) => {
  const lists: Word.ListCollection = context.document.body.lists;
  lists.load("items");

  await context.sync();

  if (lists.items.length === 0) {
    console.warn("There are no lists in this document.");
    return;
  }
  
  // Get the first list.
  const list: Word.List = lists.getFirst();
  list.load("levelTypes,levelExistences");

  await context.sync();

  const levelTypes  = list.levelTypes;
  console.log("Level types of the first list:");
  for (let i = 0; i < levelTypes.length; i++) {
    console.log(`- Level ${i + 1} (index ${i}): ${levelTypes[i]}`);
  }

  const levelExistences = list.levelExistences;
  console.log("Level existences of the first list:");
  for (let i = 0; i < levelExistences.length; i++) {
    console.log(`- Level ${i + 1} (index ${i}): ${levelExistences[i]}`);
  }
});
```

Gets the collection of `Paragraph` objects in the body.

`readonly paragraphs: Word.ParagraphCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Important: Paragraphs in tables aren't returned for requirement sets 1.1 and 1.2. From requirement set 1.3, paragraphs in tables are also returned.

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/get-word-count.yaml

// Counts how many times each term appears in the document.
await Word.run(async (context) => {
  const paragraphs: Word.ParagraphCollection = context.document.body.paragraphs;
  paragraphs.load("text");
  await context.sync();

  // Split up the document text using existing spaces as the delimiter.
  let text = [];
  paragraphs.items.forEach((item) => {
    let paragraph = item.text.trim();
    if (paragraph) {
      paragraph.split(" ").forEach((term) => {
        let currentTerm = term.trim();
        if (currentTerm) {
          text.push(currentTerm);
        }
      });
    }
  });

  // Determine the list of unique terms.
  let makeTextDistinct = new Set(text);
  let distinctText = Array.from(makeTextDistinct);
  let allSearchResults = [];

  for (let i = 0; i < distinctText.length; i++) {
    let results = context.document.body.search(distinctText[i], { matchCase: true, matchWholeWord: true });
    results.load("text");

    // Map each search term with its results.
    let correlatedResults = {
      searchTerm: distinctText[i],
      hits: results
    };

    allSearchResults.push(correlatedResults);
  }

  await context.sync();

  // Display the count for each search term.
  allSearchResults.forEach((result) => {
    let length = result.hits.items.length;

    console.log("Search term: " + result.searchTerm + " => Count: " + length);
  });
});
```

Gets the parent body of the body. For example, a table cell body's parent body could be a header. Throws an `ItemNotFound` error if there isn't a parent body.

`readonly parentBody: Word.Body;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the parent body of the body. For example, a table cell body's parent body could be a header. If there isn't a parent body, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`readonly parentBodyOrNullObject: Word.Body;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the content control that contains the body. Throws an `ItemNotFound` error if there isn't a parent content control.

`readonly parentContentControl: Word.ContentControl;`
#### Property Value

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the content control that contains the body. If there isn't a parent content control, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`readonly parentContentControlOrNullObject: Word.ContentControl;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the parent section of the body. Throws an `ItemNotFound` error if there isn't a parent section.

`readonly parentSection: Word.Section;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the parent section of the body. If there isn't a parent section, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`readonly parentSectionOrNullObject: Word.Section;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of `Shape` objects in the body, including both inline and floating shapes. Currently, only the following shapes are supported: text boxes, geometric shapes, groups, pictures, and canvases.

`readonly shapes: Word.ShapeCollection;`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Important: Be aware that with time, additional types of shapes may be supported. Therefore, your add-in should request and handle specific types of shapes.

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/45-shapes/manage-shapes-text-boxes.yaml

await Word.run(async (context) => {
  // Gets text boxes in the main document.
  const shapes: Word.ShapeCollection = context.document.body.shapes;
  shapes.load();
  await context.sync();

  if (shapes.items.length > 0) {
    console.log(`Number of shapes found in the main document: ${shapes.items.length}`);
    shapes.items.forEach(function (shape, index) {
      if (shape.type === Word.ShapeType.textBox) {
        console.log(`Shape ${index} in the main document has a text box. Properties:`, shape);
      } else {
        console.log(`Shape ${index} in the main document doesn't have a text box.`);
      }
    });
  } else {
    console.log("No shapes found in the main document.");
  }
});
```

Specifies the style name for the body. Use this property for custom styles and localized style names. To use the built-in styles that are portable between locales, see the "styleBuiltIn" property.

`style: string;`
#### Property Value

string

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the built-in style name for the body. Use this property for built-in styles that are portable between locales. To use custom styles or localized style names, see the "style" property.

`styleBuiltIn: Word.BuiltInStyleName | "Other" | "Normal" | "Heading1" | "Heading2" | "Heading3" | "Heading4" | "Heading5" | "Heading6" | "Heading7" | "Heading8" | "Heading9" | "Toc1" | "Toc2" | "Toc3" | "Toc4" | "Toc5" | "Toc6" | "Toc7" | "Toc8" | "Toc9" | "FootnoteText" | "Header" | "Footer" | "Caption" | "FootnoteReference" | "EndnoteReference" | "EndnoteText" | "Title" | "Subtitle" | "Hyperlink" | "Strong" | "Emphasis" | "NoSpacing" | "ListParagraph" | "Quote" | "IntenseQuote" | "SubtleEmphasis" | "IntenseEmphasis" | "SubtleReference" | "IntenseReference" | "BookTitle" | "Bibliography" | "TocHeading" | "TableGrid" | "PlainTable1" | "PlainTable2" | "PlainTable3" | "PlainTable4" | "PlainTable5" | "TableGridLight" | "GridTable1Light" | "GridTable1Light_Accent1" | "GridTable1Light_Accent2" | "GridTable1Light_Accent3" | "GridTable1Light_Accent4" | "GridTable1Light_Accent5" | "GridTable1Light_Accent6" | "GridTable2" | "GridTable2_Accent1" | "GridTable2_Accent2" | "GridTable2_Accent3" | "GridTable2_Accent4" | "GridTable2_Accent5" | "GridTable2_Accent6" | "GridTable3" | "GridTable3_Accent1" | "GridTable3_Accent2" | "GridTable3_Accent3" | "GridTable3_Accent4" | "GridTable3_Accent5" | "GridTable3_Accent6" | "GridTable4" | "GridTable4_Accent1" | "GridTable4_Accent2" | "GridTable4_Accent3" | "GridTable4_Accent4" | "GridTable4_Accent5" | "GridTable4_Accent6" | "GridTable5Dark" | "GridTable5Dark_Accent1" | "GridTable5Dark_Accent2" | "GridTable5Dark_Accent3" | "GridTable5Dark_Accent4" | "GridTable5Dark_Accent5" | "GridTable5Dark_Accent6" | "GridTable6Colorful" | "GridTable6Colorful_Accent1" | "GridTable6Colorful_Accent2" | "GridTable6Colorful_Accent3" | "GridTable6Colorful_Accent4" | "GridTable6Colorful_Accent5" | "GridTable6Colorful_Accent6" | "GridTable7Colorful" | "GridTable7Colorful_Accent1" | "GridTable7Colorful_Accent2" | "GridTable7Colorful_Accent3" | "GridTable7Colorful_Accent4" | "GridTable7Colorful_Accent5" | "GridTable7Colorful_Accent6" | "ListTable1Light" | "ListTable1Light_Accent1" | "ListTable1Light_Accent2" | "ListTable1Light_Accent3" | "ListTable1Light_Accent4" | "ListTable1Light_Accent5" | "ListTable1Light_Accent6" | "ListTable2" | "ListTable2_Accent1" | "ListTable2_Accent2" | "ListTable2_Accent3" | "ListTable2_Accent4" | "ListTable2_Accent5" | "ListTable2_Accent6" | "ListTable3" | "ListTable3_Accent1" | "ListTable3_Accent2" | "ListTable3_Accent3" | "ListTable3_Accent4" | "ListTable3_Accent5" | "ListTable3_Accent6" | "ListTable4" | "ListTable4_Accent1" | "ListTable4_Accent2" | "ListTable4_Accent3" | "ListTable4_Accent4" | "ListTable4_Accent5" | "ListTable4_Accent6" | "ListTable5Dark" | "ListTable5Dark_Accent1" | "ListTable5Dark_Accent2" | "ListTable5Dark_Accent3" | "ListTable5Dark_Accent4" | "ListTable5Dark_Accent5" | "ListTable5Dark_Accent6" | "ListTable6Colorful" | "ListTable6Colorful_Accent1" | "ListTable6Colorful_Accent2" | "ListTable6Colorful_Accent3" | "ListTable6Colorful_Accent4" | "ListTable6Colorful_Accent5" | "ListTable6Colorful_Accent6" | "ListTable7Colorful" | "ListTable7Colorful_Accent1" | "ListTable7Colorful_Accent2" | "ListTable7Colorful_Accent3" | "ListTable7Colorful_Accent4" | "ListTable7Colorful_Accent5" | "ListTable7Colorful_Accent6";`
#### Property Value

[Word.BuiltInStyleName](https://learn.microsoft.com/en-us/javascript/api/word/word.builtinstylename) | "Other" | "Normal" | "Heading1" | "Heading2" | "Heading3" | "Heading4" | "Heading5" | "Heading6" | "Heading7" | "Heading8" | "Heading9" | "Toc1" | "Toc2" | "Toc3" | "Toc4" | "Toc5" | "Toc6" | "Toc7" | "Toc8" | "Toc9" | "FootnoteText" | "Header" | "Footer" | "Caption" | "FootnoteReference" | "EndnoteReference" | "EndnoteText" | "Title" | "Subtitle" | "Hyperlink" | "Strong" | "Emphasis" | "NoSpacing" | "ListParagraph" | "Quote" | "IntenseQuote" | "SubtleEmphasis" | "IntenseEmphasis" | "SubtleReference" | "IntenseReference" | "BookTitle" | "Bibliography" | "TocHeading" | "TableGrid" | "PlainTable1" | "PlainTable2" | "PlainTable3" | "PlainTable4" | "PlainTable5" | "TableGridLight" | "GridTable1Light" | "GridTable1Light_Accent1" | "GridTable1Light_Accent2" | "GridTable1Light_Accent3" | "GridTable1Light_Accent4" | "GridTable1Light_Accent5" | "GridTable1Light_Accent6" | "GridTable2" | "GridTable2_Accent1" | "GridTable2_Accent2" | "GridTable2_Accent3" | "GridTable2_Accent4" | "GridTable2_Accent5" | "GridTable2_Accent6" | "GridTable3" | "GridTable3_Accent1" | "GridTable3_Accent2" | "GridTable3_Accent3" | "GridTable3_Accent4" | "GridTable3_Accent5" | "GridTable3_Accent6" | "GridTable4" | "GridTable4_Accent1" | "GridTable4_Accent2" | "GridTable4_Accent3" | "GridTable4_Accent4" | "GridTable4_Accent5" | "GridTable4_Accent6" | "GridTable5Dark" | "GridTable5Dark_Accent1" | "GridTable5Dark_Accent2" | "GridTable5Dark_Accent3" | "GridTable5Dark_Accent4" | "GridTable5Dark_Accent5" | "GridTable5Dark_Accent6" | "GridTable6Colorful" | "GridTable6Colorful_Accent1" | "GridTable6Colorful_Accent2" | "GridTable6Colorful_Accent3" | "GridTable6Colorful_Accent4" | "GridTable6Colorful_Accent5" | "GridTable6Colorful_Accent6" | "GridTable7Colorful" | "GridTable7Colorful_Accent1" | "GridTable7Colorful_Accent2" | "GridTable7Colorful_Accent3" | "GridTable7Colorful_Accent4" | "GridTable7Colorful_Accent5" | "GridTable7Colorful_Accent6" | "ListTable1Light" | "ListTable1Light_Accent1" | "ListTable1Light_Accent2" | "ListTable1Light_Accent3" | "ListTable1Light_Accent4" | "ListTable1Light_Accent5" | "ListTable1Light_Accent6" | "ListTable2" | "ListTable2_Accent1" | "ListTable2_Accent2" | "ListTable2_Accent3" | "ListTable2_Accent4" | "ListTable2_Accent5" | "ListTable2_Accent6" | "ListTable3" | "ListTable3_Accent1" | "ListTable3_Accent2" | "ListTable3_Accent3" | "ListTable3_Accent4" | "ListTable3_Accent5" | "ListTable3_Accent6" | "ListTable4" | "ListTable4_Accent1" | "ListTable4_Accent2" | "ListTable4_Accent3" | "ListTable4_Accent4" | "ListTable4_Accent5" | "ListTable4_Accent6" | "ListTable5Dark" | "ListTable5Dark_Accent1" | "ListTable5Dark_Accent2" | "ListTable5Dark_Accent3" | "ListTable5Dark_Accent4" | "ListTable5Dark_Accent5" | "ListTable5Dark_Accent6" | "ListTable6Colorful" | "ListTable6Colorful_Accent1" | "ListTable6Colorful_Accent2" | "ListTable6Colorful_Accent3" | "ListTable6Colorful_Accent4" | "ListTable6Colorful_Accent5" | "ListTable6Colorful_Accent6" | "ListTable7Colorful" | "ListTable7Colorful_Accent1" | "ListTable7Colorful_Accent2" | "ListTable7Colorful_Accent3" | "ListTable7Colorful_Accent4" | "ListTable7Colorful_Accent5" | "ListTable7Colorful_Accent6"

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of `Table` objects in the body.

`readonly tables: Word.TableCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/40-tables/table-cell-access.yaml

// Gets the content of the first cell in the first table.
await Word.run(async (context) => {
  const firstCell: Word.Body = context.document.body.tables.getFirst().getCell(0, 0).body;
  firstCell.load("text");

  await context.sync();
  console.log("First cell's text is: " + firstCell.text);
});
```

Gets the text of the body. Use the `insertText` method to insert text.

`readonly text: string;`
#### Property Value

string

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-body.yaml

// Gets the text content of the body.
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
  // Create a proxy object for the document body.
  const body: Word.Body = context.document.body;

  // Queue a command to load the text in document body.
  body.load("text");

  // Synchronize the document state by executing the queued commands, and return a promise to indicate task completion.
  await context.sync();

  console.log("Body contents (text): " + body.text);
});
```

Gets the type of the body. The type can be `mainDoc`, `section`, `header`, `footer`, or `tableCell`. Additional types `footnote`, `endnote`, and `noteItem` are supported in WordApi 1.5 and later.

`readonly type: Word.BodyType | "Unknown" | "MainDoc" | "Section" | "Header" | "Footer" | "TableCell" | "Footnote" | "Endnote" | "NoteItem" | "Shape";`
#### Property Value

[Word.BodyType](https://learn.microsoft.com/en-us/javascript/api/word/word.bodytype) | "Unknown" | "MainDoc" | "Section" | "Header" | "Footer" | "TableCell" | "Footnote" | "Endnote" | "NoteItem" | "Shape"

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-footnotes.yaml

// Gets the referenced note's item type and body type, which are both "Footnote".
await Word.run(async (context) => {
  const footnotes: Word.NoteItemCollection = context.document.body.footnotes;
  footnotes.load("items");
  await context.sync();

  const referenceNumber = (document.getElementById("input-reference") as HTMLInputElement).value;
  const mark = Number.parseInt(referenceNumber, 10) - 1;
  const item: Word.NoteItem = footnotes.items[mark];
  console.log(`Note type of footnote ${referenceNumber}: ${item.type}`);

  item.body.load("type");
  await context.sync();

  console.log(`Body type of note: ${item.body.type}`);
});
```

Clears the contents of the `Body` object. The user can perform the undo operation on the cleared content.

`clear(): void;`
#### Returns

void

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-body.yaml

// Clears out the content from the document body.
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
  // Create a proxy object for the document body.
  const body: Word.Body = context.document.body;

  // Queue a command to clear the contents of the body.
  body.clear();

  console.log("Cleared the body contents.");
});

// The Silly stories add-in sample shows how the clear method can be used to clear the contents of a document.
// https://aka.ms/sillystorywordaddin
```

Gets comments associated with the body.

`getComments(): Word.CommentCollection;`
#### Returns

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-comments.yaml

// Gets the comments in the document body.
await Word.run(async (context) => {
  const comments: Word.CommentCollection = context.document.body.getComments();

  // Load objects to log in the console.
  comments.load();
  await context.sync();

  console.log("All comments:", comments);
});
```

Gets the currently supported content controls in the body.

`getContentControls(options?: Word.ContentControlOptions): Word.ContentControlCollection;`
#### Parameters

#### Returns

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Important: If specific types are provided in the options parameter, only content controls of supported types are returned. Be aware that an exception will be thrown on using methods of a generic [Word.ContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol) that aren't relevant for the specific type. With time, additional types of content controls may be supported. Therefore, your add-in should request and handle specific types of content controls.

Gets an HTML representation of the `Body` object. When rendered in a web page or HTML viewer, the formatting will be a close, but not exact, match for of the formatting of the document. This method doesn't return the exact same HTML for the same document on different platforms (Windows, Mac, Word on the web, etc.). If you need exact fidelity, or consistency across platforms, use `Body.getOoxml()` and convert the returned XML to HTML.

`getHtml(): OfficeExtension.ClientResult<string>;`
#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-body.yaml

// Gets the HTML that represents the content of the body.
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
  // Create a proxy object for the document body.
  const body: Word.Body = context.document.body;

  // Queue a command to get the HTML contents of the body.
  const bodyHTML = body.getHtml();

  // Synchronize the document state by executing the queued commands, and return a promise to indicate task completion.
  await context.sync();

  console.log("Body contents (HTML): " + bodyHTML.value);
});
```

Gets the OOXML (Office Open XML) representation of the `Body` object.

`getOoxml(): OfficeExtension.ClientResult<string>;`
#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-body.yaml

// Gets the OOXML that represents the content of the body.
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
  // Create a proxy object for the document body.
  const body: Word.Body = context.document.body;

  // Queue a command to get the OOXML contents of the body.
  const bodyOOXML = body.getOoxml();

  // Synchronize the document state by executing the queued commands, and return a promise to indicate task completion.
  await context.sync();

  console.log("Body contents (OOXML): " + bodyOOXML.value);
});
```

Gets the whole body, or the starting or ending point of the body, as a range.

`getRange(rangeLocation?: Word.RangeLocation.whole | Word.RangeLocation.start | Word.RangeLocation.end | Word.RangeLocation.after | Word.RangeLocation.content | "Whole" | "Start" | "End" | "After" | "Content"): Word.Range;`
#### Parameters

rangeLocation
[whole](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-whole-member) | [start](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-end-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-after-member) | [content](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-content-member) | "Whole" | "Start" | "End" | "After" | "Content"

Optional. The range location must be `whole`, `start`, `end`, `after`, or `content`.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/20-lists/format-list-range.yaml

// Gets the range covering the entire body and reads list formatting properties.
await Word.run(async (context) => {
  const bodyRange: Word.Range = context.document.body.getRange();
  const listFormat: Word.ListFormat = bodyRange.listFormat;
  listFormat.load("isSingleList, listType, listLevelNumber, listString, listValue");
  await context.sync();

  console.log("List format info for the body range:");
  console.log(`- Is single list: ${listFormat.isSingleList}`);
  console.log(`- List type: ${listFormat.listType}`);
  console.log(`- List level number (first paragraph): ${listFormat.listLevelNumber}`);
  console.log(`- List string (first paragraph): "${listFormat.listString}"`);
  console.log(`- List value (first paragraph): ${listFormat.listValue}`);
});
```

Gets reviewed text based on ChangeTrackingVersion selection.

`getReviewedText(changeTrackingVersion?: Word.ChangeTrackingVersion): OfficeExtension.ClientResult<string>;`
#### Parameters

#### Returns

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets reviewed text based on ChangeTrackingVersion selection.

`getReviewedText(changeTrackingVersion?: "Original" | "Current"): OfficeExtension.ClientResult<string>;`
#### Parameters

changeTrackingVersion
"Original" | "Current"

Optional. The value must be `original` or `current`. The default is `current`.

#### Returns

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of the `TrackedChange` objects in the body.

`getTrackedChanges(): Word.TrackedChangeCollection;`
#### Returns

#### Remarks

[API set: WordApi 1.6](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-tracked-changes.yaml

// Gets all tracked changes.
await Word.run(async (context) => {
  const body: Word.Body = context.document.body;
  const trackedChanges: Word.TrackedChangeCollection = body.getTrackedChanges();
  trackedChanges.load();
  await context.sync();

  console.log(trackedChanges);
});
```

Inserts a break at the specified location in the main document.

`insertBreak(breakType: Word.BreakType | "Page" | "Next" | "SectionNext" | "SectionContinuous" | "SectionEven" | "SectionOdd" | "Line", insertLocation: Word.InsertLocation.start | Word.InsertLocation.end | "Start" | "End"): void;`
#### Parameters

breakType
[Word.BreakType](https://learn.microsoft.com/en-us/javascript/api/word/word.breaktype) | "Page" | "Next" | "SectionNext" | "SectionContinuous" | "SectionEven" | "SectionOdd" | "Line"

The break type to add to the body.

insertLocation
[start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | "Start" | "End"

The value must be `start` or `end`.

#### Returns

void

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-body.yaml

// Inserts a page break at the beginning of the document.
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
  // Create a proxy object for the document body.
  const body: Word.Body = context.document.body;

  // Queue a command to insert a page break at the start of the document body.
  body.insertBreak(Word.BreakType.page, Word.InsertLocation.start);

  // Synchronize the document state by executing the queued commands, and return a promise to indicate task completion.
  await context.sync();

  console.log("Added a page break at the start of the document body.");
});
```

Wraps the `Body` object with a content control.

`insertContentControl(contentControlType?: Word.ContentControlType.richText | Word.ContentControlType.plainText | Word.ContentControlType.checkBox | Word.ContentControlType.dropDownList | Word.ContentControlType.comboBox | Word.ContentControlType.buildingBlockGallery | Word.ContentControlType.datePicker | Word.ContentControlType.repeatingSection | Word.ContentControlType.picture | Word.ContentControlType.group | "RichText" | "PlainText" | "CheckBox" | "DropDownList" | "ComboBox" | "BuildingBlockGallery" | "DatePicker" | "RepeatingSection" | "Picture" | "Group"): Word.ContentControl;`
#### Parameters

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Note: The `contentControlType` parameter was introduced in WordApi 1.5. `plainText` support was added in WordApi 1.5. `checkBox` support was added in WordApi 1.7. `dropDownList` and `comboBox` support was added in WordApi 1.9. Support for `buildingBlockGallery`, `datePicker`, `group`, `picture`, and `repeatingSection` was added in WordApiDesktop 1.3.

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-body.yaml

// Creates a content control using the document body.
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
  // Create a proxy object for the document body.
  const body: Word.Body = context.document.body;

  // Queue a command to wrap the body in a content control.
  body.insertContentControl();

  // Synchronize the document state by executing the queued commands, and return a promise to indicate task completion.
  await context.sync();

  console.log("Wrapped the body in a content control.");
});
```

Inserts a document into the body at the specified location.

`insertFileFromBase64(base64File: string, insertLocation: Word.InsertLocation.replace | Word.InsertLocation.start | Word.InsertLocation.end | "Replace" | "Start" | "End"): Word.Range;`
#### Parameters

base64File
string

The Base64-encoded content of a .docx file.

insertLocation
[replace](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-replace-member) | [start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | "Replace" | "Start" | "End"

The value must be `replace`, `start`, or `end`.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Insertion isn't supported if the document being inserted contains an ActiveX control (likely in a form field). Consider replacing such a form field with a content control or other option appropriate for your scenario.

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-body.yaml

// Inserts the body from the external document at the beginning of this document.
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
  // Create a proxy object for the document body.
  const body: Word.Body = context.document.body;

  // Queue a command to insert the Base64-encoded string representation of the body of the selected .docx file at the beginning of the current document.
  body.insertFileFromBase64(externalDocument, Word.InsertLocation.start);

  // Synchronize the document state by executing the queued commands, and return a promise to indicate task completion.
  await context.sync();

  console.log("Added Base64-encoded text to the beginning of the document body.");
});
```

Inserts HTML at the specified location.

`insertHtml(html: string, insertLocation: Word.InsertLocation.replace | Word.InsertLocation.start | Word.InsertLocation.end | "Replace" | "Start" | "End"): Word.Range;`
#### Parameters

html
string

The HTML to be inserted in the document.

insertLocation
[replace](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-replace-member) | [start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | "Replace" | "Start" | "End"

The value must be `replace`, `start`, or `end`.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-body.yaml

// Inserts the HTML at the beginning of this document.
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
  // Create a proxy object for the document body.
  const body: Word.Body = context.document.body;

  // Queue a command to insert HTML at the beginning of the document.
  body.insertHtml("<strong>This is text inserted with body.insertHtml()</strong>", Word.InsertLocation.start);

  // Synchronize the document state by executing the queued commands, and return a promise to indicate task completion.
  await context.sync();

  console.log("HTML added to the beginning of the document body.");
});
```

Inserts a picture into the body at the specified location.

`insertInlinePictureFromBase64(base64EncodedImage: string, insertLocation: Word.InsertLocation.start | Word.InsertLocation.end | "Start" | "End"): Word.InlinePicture;`
#### Parameters

base64EncodedImage
string

The Base64-encoded image to be inserted in the body.

insertLocation
[start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | "Start" | "End"

The value must be `start` or `end`.

#### Returns

#### Remarks

[API set: WordApi 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-body.yaml

// Inserts an image inline at the beginning of this document.
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
  // Create a proxy object for the document body.
  const body: Word.Body = context.document.body;

  // Base64-encoded image to insert inline.
  const base64EncodedImg =
    "iVBORw0KGgoAAAANSUhEUgAAAB4AAAANCAIAAAAxEEnAAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAACFSURBVDhPtY1BEoQwDMP6/0+XgIMTBAeYoTqso9Rkx1zG+tNj1H94jgGzeNSjteO5vtQQuG2seO0av8LzGbe3anzRoJ4ybm/VeKEerAEbAUpW4aWQCmrGFWykRzGBCnYy2ha3oAIq2MloW9yCCqhgJ6NtcQsqoIKdjLbFLaiACnYyf2fODbrjZcXfr2F4AAAAAElFTkSuQmCC";

  // Queue a command to insert a Base64-encoded image at the beginning of the current document.
  body.insertInlinePictureFromBase64(base64EncodedImg, Word.InsertLocation.start);

  // Synchronize the document state by executing the queued commands, and return a promise to indicate task completion.
  await context.sync();

  console.log("Added a Base64-encoded image to the beginning of the document body.");
});
```

Inserts OOXML at the specified location.

`insertOoxml(ooxml: string, insertLocation: Word.InsertLocation.replace | Word.InsertLocation.start | Word.InsertLocation.end | "Replace" | "Start" | "End"): Word.Range;`
#### Parameters

ooxml
string

The OOXML to be inserted.

insertLocation
[replace](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-replace-member) | [start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | "Replace" | "Start" | "End"

The value must be `replace`, `start`, or `end`.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-body.yaml

// Inserts OOXML at the beginning of this document.
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
  // Create a proxy object for the document body.
  const body: Word.Body = context.document.body;

  // Queue a command to insert OOXML at the beginning of the body.
  body.insertOoxml(
    "<pkg:package xmlns:pkg='http://schemas.microsoft.com/office/2006/xmlPackage'><pkg:part pkg:name='/_rels/.rels' pkg:contentType='application/vnd.openxmlformats-package.relationships+xml' pkg:padding='512'><pkg:xmlData><Relationships xmlns='http://schemas.openxmlformats.org/package/2006/relationships'><Relationship Id='rId1' Type='http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument' Target='word/document.xml'/></Relationships></pkg:xmlData></pkg:part><pkg:part pkg:name='/word/document.xml' pkg:contentType='application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml'><pkg:xmlData><w:document xmlns:w='http://schemas.openxmlformats.org/wordprocessingml/2006/main' ><w:body><w:p><w:pPr><w:spacing w:before='360' w:after='0' w:line='480' w:lineRule='auto'/><w:rPr><w:color w:val='70AD47' w:themeColor='accent6'/><w:sz w:val='28'/></w:rPr></w:pPr><w:r><w:rPr><w:color w:val='70AD47' w:themeColor='accent6'/><w:sz w:val='28'/></w:rPr><w:t>This text has formatting directly applied to achieve its font size, color, line spacing, and paragraph spacing.</w:t></w:r></w:p></w:body></w:document></pkg:xmlData></pkg:part></pkg:package>",
    Word.InsertLocation.start
  );

  // Synchronize the document state by executing the queued commands, and return a promise to indicate task completion.
  await context.sync();

  console.log("Added OOXML to the beginning of the document body.");
});

// Read "Understand when and how to use Office Open XML in your Word add-in" for guidance on working with OOXML.
// https://learn.microsoft.com/office/dev/add-ins/word/create-better-add-ins-for-word-with-office-open-xml

// The Word-Add-in-DocumentAssembly sample shows how you can use this API to assemble a document.
// https://github.com/OfficeDev/Word-Add-in-DocumentAssembly
```

Inserts a paragraph at the specified location.

`insertParagraph(paragraphText: string, insertLocation: Word.InsertLocation.start | Word.InsertLocation.end | "Start" | "End"): Word.Paragraph;`
#### Parameters

paragraphText
string

The paragraph text to be inserted.

insertLocation
[start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | "Start" | "End"

The value must be `start` or `end`.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/insert-formatted-text.yaml

await Word.run(async (context) => {
  // Second sentence, let's insert it as a paragraph after the previously inserted one.
  const secondSentence: Word.Paragraph = context.document.body.insertParagraph(
    "This is the first text with a custom style.",
    "End"
  );
  secondSentence.font.set({
    bold: false,
    italic: true,
    name: "Berlin Sans FB",
    color: "blue",
    size: 30
  });

  await context.sync();
});
```

Inserts a table with the specified number of rows and columns.

`insertTable(rowCount: number, columnCount: number, insertLocation: Word.InsertLocation.start | Word.InsertLocation.end | "Start" | "End", values?: string[][]): Word.Table;`
#### Parameters

rowCount
number

The number of rows in the table.

columnCount
number

The number of columns in the table.

insertLocation
[start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | "Start" | "End"

The value must be `start` or `end`.

values
string[][]

Optional 2D array. Cells are filled if the corresponding strings are specified in the array.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/40-tables/table-cell-access.yaml

await Word.run(async (context) => {
  // Use a two-dimensional array to hold the initial table values.
  const data = [
    ["Tokyo", "Beijing", "Seattle"],
    ["Apple", "Orange", "Pineapple"]
  ];
  const table: Word.Table = context.document.body.insertTable(2, 3, "Start", data);
  table.styleBuiltIn = Word.BuiltInStyleName.gridTable5Dark_Accent2;
  table.styleFirstColumn = false;

  await context.sync();
});
```

Inserts text into the body at the specified location.

`insertText(text: string, insertLocation: Word.InsertLocation.replace | Word.InsertLocation.start | Word.InsertLocation.end | "Replace" | "Start" | "End"): Word.Range;`
#### Parameters

text
string

Text to be inserted.

insertLocation
[replace](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-replace-member) | [start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | "Replace" | "Start" | "End"

The value must be `replace`, `start`, or `end`.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-body.yaml

// Inserts text at the beginning of this document.
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
  // Create a proxy object for the document body.
  const body: Word.Body = context.document.body;

  // Queue a command to insert text at the beginning of the current document.
  body.insertText('This is text inserted with body.insertText()', Word.InsertLocation.start);

  // Synchronize the document state by executing the queued commands, and return a promise to indicate task completion.
  await context.sync();

  console.log("Text added to the beginning of the document body.");
});
```

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

`load(options?: Word.Interfaces.BodyLoadOptions): Word.Body;`
#### Parameters

#### Returns

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

`load(propertyNames?: string | string[]): Word.Body;`
#### Parameters

propertyNames
string | string[]

A comma-delimited string or an array of strings that specify the properties to load.

#### Returns

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

```
load(propertyNamesAndPaths?: {
            select?: string;
            expand?: string;
        }): Word.Body;
```

#### Parameters

propertyNamesAndPaths
{ select?: string; expand?: string; }

`propertyNamesAndPaths.select` is a comma-delimited string that specifies the properties to load, and `propertyNamesAndPaths.expand` is a comma-delimited string that specifies the navigation properties to load.

#### Returns

Performs a search with the specified search options on the scope of the `Body` object. The search results are a collection of `Range` objects.

```
search(searchText: string, searchOptions?: Word.SearchOptions | {
            ignorePunct?: boolean;
            ignoreSpace?: boolean;
            matchCase?: boolean;
            matchPrefix?: boolean;
            matchSuffix?: boolean;
            matchWholeWord?: boolean;
            matchWildcards?: boolean;
        }): Word.RangeCollection;
```

#### Parameters

searchText
string

The search text. Can be a maximum of 255 characters.

searchOptions
[Word.SearchOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.searchoptions) | { ignorePunct?: boolean; ignoreSpace?: boolean; matchCase?: boolean; matchPrefix?: boolean; matchSuffix?: boolean; matchWholeWord?: boolean; matchWildcards?: boolean; }

Optional. Options for the search.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/search.yaml

// Does a basic text search and highlights matches in the document.
await Word.run(async (context) => {
  const results : Word.RangeCollection = context.document.body.search("extend");
  results.load("length");

  await context.sync();

  // Let's traverse the search results and highlight matches.
  for (let i = 0; i < results.items.length; i++) {
    results.items[i].font.highlightColor = "yellow";
  }

  await context.sync();
});

...

// Does a wildcard search and highlights matches in the document.
await Word.run(async (context) => {
  // Construct a wildcard expression and set matchWildcards to true in order to use wildcards.
  const results : Word.RangeCollection = context.document.body.search("$*.[0-9][0-9]", { matchWildcards: true });
  results.load("length");

  await context.sync();

  // Let's traverse the search results and highlight matches.
  for (let i = 0; i < results.items.length; i++) {
    results.items[i].font.highlightColor = "red";
    results.items[i].font.color = "white";
  }

  await context.sync();
});
```

Selects the body and navigates the Word UI to it.

`select(selectionMode?: Word.SelectionMode): void;`
#### Parameters

selectionMode[Word.SelectionMode](https://learn.microsoft.com/en-us/javascript/api/word/word.selectionmode)
Optional. The selection mode must be `select`, `start`, or `end`. `select` is the default.

#### Returns

void

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-body.yaml

// Selects the entire body.
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
  // Create a proxy object for the document body.
  const body: Word.Body = context.document.body;

  // Queue a command to select the document body.
  // The Word UI will move to the selected document body.
  body.select();

  console.log("Selected the document body.");
});
```

Selects the body and navigates the Word UI to it.

`select(selectionMode?: "Select" | "Start" | "End"): void;`
#### Parameters

selectionMode
"Select" | "Start" | "End"

Optional. The selection mode must be `select`, `start`, or `end`. `select` is the default.

#### Returns

void

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Sets multiple properties of an object at the same time. You can pass either a plain object with the appropriate properties, or another API object of the same type.

`set(properties: Interfaces.BodyUpdateData, options?: OfficeExtension.UpdateOptions): void;`
#### Parameters

properties[Word.Interfaces.BodyUpdateData](https://learn.microsoft.com/en-us/javascript/api/word/word.interfaces.bodyupdatedata)
A JavaScript object with properties that are structured isomorphically to the properties of the object on which the method is called.

#### Returns

void

Sets multiple properties on the object at the same time, based on an existing loaded object.

`set(properties: Word.Body): void;`
#### Parameters

#### Returns

void

Overrides the JavaScript `toJSON()` method in order to provide more useful output when an API object is passed to `JSON.stringify()`. (`JSON.stringify`, in turn, calls the `toJSON` method of the object that's passed to it.) Whereas the original `Word.Body` object is an API object, the `toJSON` method returns a plain JavaScript object (typed as `Word.Interfaces.BodyData`) that contains shallow copies of any loaded child properties from the original object.

`toJSON(): Word.Interfaces.BodyData;`
#### Returns

Track the object for automatic adjustment based on surrounding changes in the document. This call is a shorthand for [context.trackedObjects.add(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). If you're using this object across `.sync` calls and outside the sequential execution of a ".run" batch, and get an "InvalidObjectPath" error when setting a property or invoking a method on the object, you need to add the object to the tracked object collection when the object was first created. If this object is part of a collection, you should also track the parent collection.

`track(): Word.Body;`
#### Returns

Release the memory associated with this object, if it has previously been tracked. This call is shorthand for [context.trackedObjects.remove(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). Having many tracked objects slows down the host application, so please remember to free any objects you add, once you're done using them. You'll need to call `context.sync()` before the memory release takes effect.

`untrack(): Word.Body;`
#### Returns

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Occurs when new comments are added.

`readonly onCommentAdded: OfficeExtension.EventHandlers<Word.CommentEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/99-preview-apis/manage-comments.yaml

// Registers event handlers.
await Word.run(async (context) => {
  const body: Word.Body = context.document.body;
  body.track();
  await context.sync();

  eventContexts[0] = body.onCommentAdded.add(onEventHandler);
  eventContexts[1] = body.onCommentChanged.add(onChangedHandler);
  eventContexts[2] = body.onCommentDeleted.add(onEventHandler);
  eventContexts[3] = body.onCommentDeselected.add(onEventHandler);
  eventContexts[4] = body.onCommentSelected.add(onEventHandler);
  await context.sync();

  console.log("Event handlers registered.");
});

...

async function onEventHandler(event: Word.CommentEventArgs) {
  // Handler for all events except onCommentChanged.
  await Word.run(async (context) => {
    console.log(`${event.type} event detected. Event source: ${event.source}. Comment info:`, event.commentDetails);
  });
}
```

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Occurs when a comment or its reply is changed.

`readonly onCommentChanged: OfficeExtension.EventHandlers<Word.CommentEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/99-preview-apis/manage-comments.yaml

// Registers event handlers.
await Word.run(async (context) => {
  const body: Word.Body = context.document.body;
  body.track();
  await context.sync();

  eventContexts[0] = body.onCommentAdded.add(onEventHandler);
  eventContexts[1] = body.onCommentChanged.add(onChangedHandler);
  eventContexts[2] = body.onCommentDeleted.add(onEventHandler);
  eventContexts[3] = body.onCommentDeselected.add(onEventHandler);
  eventContexts[4] = body.onCommentSelected.add(onEventHandler);
  await context.sync();

  console.log("Event handlers registered.");
});

...

async function onChangedHandler(event: Word.CommentEventArgs) {
  await Word.run(async (context) => {
    console.log(
      `${event.type} event detected. ${event.changeType} change made. Event source: ${event.source}. Comment info:`, event.commentDetails
    );
  });
}
```

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Occurs when comments are deleted.

`readonly onCommentDeleted: OfficeExtension.EventHandlers<Word.CommentEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/99-preview-apis/manage-comments.yaml

// Registers event handlers.
await Word.run(async (context) => {
  const body: Word.Body = context.document.body;
  body.track();
  await context.sync();

  eventContexts[0] = body.onCommentAdded.add(onEventHandler);
  eventContexts[1] = body.onCommentChanged.add(onChangedHandler);
  eventContexts[2] = body.onCommentDeleted.add(onEventHandler);
  eventContexts[3] = body.onCommentDeselected.add(onEventHandler);
  eventContexts[4] = body.onCommentSelected.add(onEventHandler);
  await context.sync();

  console.log("Event handlers registered.");
});

...

async function onEventHandler(event: Word.CommentEventArgs) {
  // Handler for all events except onCommentChanged.
  await Word.run(async (context) => {
    console.log(`${event.type} event detected. Event source: ${event.source}. Comment info:`, event.commentDetails);
  });
}
```

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Occurs when a comment is deselected.

`readonly onCommentDeselected: OfficeExtension.EventHandlers<Word.CommentEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/99-preview-apis/manage-comments.yaml

// Registers event handlers.
await Word.run(async (context) => {
  const body: Word.Body = context.document.body;
  body.track();
  await context.sync();

  eventContexts[0] = body.onCommentAdded.add(onEventHandler);
  eventContexts[1] = body.onCommentChanged.add(onChangedHandler);
  eventContexts[2] = body.onCommentDeleted.add(onEventHandler);
  eventContexts[3] = body.onCommentDeselected.add(onEventHandler);
  eventContexts[4] = body.onCommentSelected.add(onEventHandler);
  await context.sync();

  console.log("Event handlers registered.");
});

...

async function onEventHandler(event: Word.CommentEventArgs) {
  // Handler for all events except onCommentChanged.
  await Word.run(async (context) => {
    console.log(`${event.type} event detected. Event source: ${event.source}. Comment info:`, event.commentDetails);
  });
}
```

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Occurs when a comment is selected.

`readonly onCommentSelected: OfficeExtension.EventHandlers<Word.CommentEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/99-preview-apis/manage-comments.yaml

// Registers event handlers.
await Word.run(async (context) => {
  const body: Word.Body = context.document.body;
  body.track();
  await context.sync();

  eventContexts[0] = body.onCommentAdded.add(onEventHandler);
  eventContexts[1] = body.onCommentChanged.add(onChangedHandler);
  eventContexts[2] = body.onCommentDeleted.add(onEventHandler);
  eventContexts[3] = body.onCommentDeselected.add(onEventHandler);
  eventContexts[4] = body.onCommentSelected.add(onEventHandler);
  await context.sync();

  console.log("Event handlers registered.");
});

...

async function onEventHandler(event: Word.CommentEventArgs) {
  // Handler for all events except onCommentChanged.
  await Word.run(async (context) => {
    console.log(`${event.type} event detected. Event source: ${event.source}. Comment info:`, event.commentDetails);
  });
}
```




# SOURCE: https://learn.microsoft.com/en-us/javascript/api/word/word.range
---
Title: Word.Range class - Office Add-ins

URL Source: https://learn.microsoft.com/en-us/javascript/api/word/word.range

Markdown Content:
Represents a contiguous area in a document.

Extends

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

*   [Word.Body](https://learn.microsoft.com/en-us/javascript/api/word/word.body): [getRange](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-getrange-member(1)), [insertFileFromBase64](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-insertfilefrombase64-member(1)), [insertHtml](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-inserthtml-member(1)), [insertOoxml](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-insertooxml-member(1)), [insertText](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-inserttext-member(1))
*   [Word.Bookmark](https://learn.microsoft.com/en-us/javascript/api/word/word.bookmark): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.bookmark#word-word-bookmark-range-member)
*   [Word.BookmarkCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.bookmarkcollection): [add](https://learn.microsoft.com/en-us/javascript/api/word/word.bookmarkcollection#word-word-bookmarkcollection-add-member(1))
*   [Word.Break](https://learn.microsoft.com/en-us/javascript/api/word/word.break): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.break#word-word-break-range-member)
*   [Word.BuildingBlock](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblock): [insert](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblock#word-word-buildingblock-insert-member(1))
*   [Word.BuildingBlockCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblockcollection): [add](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblockcollection#word-word-buildingblockcollection-add-member(1))
*   [Word.BuildingBlockEntryCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblockentrycollection): [add](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblockentrycollection#word-word-buildingblockentrycollection-add-member(1))
*   [Word.BuildingBlockGalleryContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblockgallerycontentcontrol): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblockgallerycontentcontrol#word-word-buildingblockgallerycontentcontrol-range-member)
*   [Word.CoauthoringLock](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthoringlock): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthoringlock#word-word-coauthoringlock-range-member)
*   [Word.CoauthoringLockAddOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthoringlockaddoptions): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthoringlockaddoptions#word-word-coauthoringlockaddoptions-range-member)
*   [Word.CoauthoringUpdate](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthoringupdate): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthoringupdate#word-word-coauthoringupdate-range-member)
*   [Word.Comment](https://learn.microsoft.com/en-us/javascript/api/word/word.comment): [getRange](https://learn.microsoft.com/en-us/javascript/api/word/word.comment#word-word-comment-getrange-member(1))
*   [Word.Conflict](https://learn.microsoft.com/en-us/javascript/api/word/word.conflict): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.conflict#word-word-conflict-range-member)
*   [Word.ContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol): [getRange](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-getrange-member(1)), [insertFileFromBase64](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-insertfilefrombase64-member(1)), [insertHtml](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-inserthtml-member(1)), [insertOoxml](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-insertooxml-member(1)), [insertText](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-inserttext-member(1))
*   [Word.ContentControlPlaceholderOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrolplaceholderoptions): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrolplaceholderoptions#word-word-contentcontrolplaceholderoptions-range-member)
*   [Word.CritiqueAnnotation](https://learn.microsoft.com/en-us/javascript/api/word/word.critiqueannotation): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.critiqueannotation#word-word-critiqueannotation-range-member)
*   [Word.DatePickerContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.datepickercontentcontrol): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.datepickercontentcontrol#word-word-datepickercontentcontrol-range-member)
*   [Word.Document](https://learn.microsoft.com/en-us/javascript/api/word/word.document): [content](https://learn.microsoft.com/en-us/javascript/api/word/word.document#word-word-document-content-member), [getBookmarkRange](https://learn.microsoft.com/en-us/javascript/api/word/word.document#word-word-document-getbookmarkrange-member(1)), [getBookmarkRangeOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.document#word-word-document-getbookmarkrangeornullobject-member(1)), [getRange](https://learn.microsoft.com/en-us/javascript/api/word/word.document#word-word-document-getrange-member(1)), [getSelection](https://learn.microsoft.com/en-us/javascript/api/word/word.document#word-word-document-getselection-member(1)), [goTo](https://learn.microsoft.com/en-us/javascript/api/word/word.document#word-word-document-goto-member(1))
*   [Word.DocumentCreated](https://learn.microsoft.com/en-us/javascript/api/word/word.documentcreated): [getBookmarkRange](https://learn.microsoft.com/en-us/javascript/api/word/word.documentcreated#word-word-documentcreated-getbookmarkrange-member(1)), [getBookmarkRangeOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.documentcreated#word-word-documentcreated-getbookmarkrangeornullobject-member(1))
*   [Word.Editor](https://learn.microsoft.com/en-us/javascript/api/word/word.editor): [nextRange](https://learn.microsoft.com/en-us/javascript/api/word/word.editor#word-word-editor-nextrange-member), [range](https://learn.microsoft.com/en-us/javascript/api/word/word.editor#word-word-editor-range-member)
*   [Word.Field](https://learn.microsoft.com/en-us/javascript/api/word/word.field): [result](https://learn.microsoft.com/en-us/javascript/api/word/word.field#word-word-field-result-member)
*   [Word.Frame](https://learn.microsoft.com/en-us/javascript/api/word/word.frame): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.frame#word-word-frame-range-member)
*   [Word.FrameCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.framecollection): [add](https://learn.microsoft.com/en-us/javascript/api/word/word.framecollection#word-word-framecollection-add-member(1))
*   [Word.GroupContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.groupcontentcontrol): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.groupcontentcontrol#word-word-groupcontentcontrol-range-member)
*   [Word.HtmlDivision](https://learn.microsoft.com/en-us/javascript/api/word/word.htmldivision): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.htmldivision#word-word-htmldivision-range-member)
*   [Word.Hyperlink](https://learn.microsoft.com/en-us/javascript/api/word/word.hyperlink): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.hyperlink#word-word-hyperlink-range-member)
*   [Word.HyperlinkCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.hyperlinkcollection): [add](https://learn.microsoft.com/en-us/javascript/api/word/word.hyperlinkcollection#word-word-hyperlinkcollection-add-member(1))
*   [Word.Index](https://learn.microsoft.com/en-us/javascript/api/word/word.index): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.index#word-word-index-range-member)
*   [Word.IndexCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.indexcollection): [add](https://learn.microsoft.com/en-us/javascript/api/word/word.indexcollection#word-word-indexcollection-add-member(1)), [markAllEntries](https://learn.microsoft.com/en-us/javascript/api/word/word.indexcollection#word-word-indexcollection-markallentries-member(1))
*   [Word.InlinePicture](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture): [getRange](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-getrange-member(1)), [insertFileFromBase64](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-insertfilefrombase64-member(1)), [insertHtml](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-inserthtml-member(1)), [insertOoxml](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-insertooxml-member(1)), [insertText](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-inserttext-member(1))
*   [Word.NoteItem](https://learn.microsoft.com/en-us/javascript/api/word/word.noteitem): [reference](https://learn.microsoft.com/en-us/javascript/api/word/word.noteitem#word-word-noteitem-reference-member)
*   [Word.Page](https://learn.microsoft.com/en-us/javascript/api/word/word.page): [getRange](https://learn.microsoft.com/en-us/javascript/api/word/word.page#word-word-page-getrange-member(1))
*   [Word.Paragraph](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph): [getRange](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-getrange-member(1)), [insertFileFromBase64](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-insertfilefrombase64-member(1)), [insertHtml](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-inserthtml-member(1)), [insertOoxml](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-insertooxml-member(1)), [insertText](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-inserttext-member(1))
*   [Word.ParagraphCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraphcollection): [add](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraphcollection#word-word-paragraphcollection-add-member(1))
*   [Word.PictureContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.picturecontentcontrol): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.picturecontentcontrol#word-word-picturecontentcontrol-range-member)
*   [Word.RangeCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.rangecollection): [getFirst](https://learn.microsoft.com/en-us/javascript/api/word/word.rangecollection#word-word-rangecollection-getfirst-member(1)), [getFirstOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.rangecollection#word-word-rangecollection-getfirstornullobject-member(1)), [items](https://learn.microsoft.com/en-us/javascript/api/word/word.rangecollection#word-word-rangecollection-items-member)
*   [Word.RangeScopedCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.rangescopedcollection): [getItem](https://learn.microsoft.com/en-us/javascript/api/word/word.rangescopedcollection#word-word-rangescopedcollection-getitem-member(1)), [items](https://learn.microsoft.com/en-us/javascript/api/word/word.rangescopedcollection#word-word-rangescopedcollection-items-member)
*   [Word.RepeatingSectionContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.repeatingsectioncontentcontrol): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.repeatingsectioncontentcontrol#word-word-repeatingsectioncontentcontrol-range-member)
*   [Word.RepeatingSectionItem](https://learn.microsoft.com/en-us/javascript/api/word/word.repeatingsectionitem): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.repeatingsectionitem#word-word-repeatingsectionitem-range-member)
*   [Word.Revision](https://learn.microsoft.com/en-us/javascript/api/word/word.revision): [movedRange](https://learn.microsoft.com/en-us/javascript/api/word/word.revision#word-word-revision-movedrange-member), [range](https://learn.microsoft.com/en-us/javascript/api/word/word.revision#word-word-revision-range-member)
*   [Word.Selection](https://learn.microsoft.com/en-us/javascript/api/word/word.selection): [formattedText](https://learn.microsoft.com/en-us/javascript/api/word/word.selection#word-word-selection-formattedtext-member), [getNextRange](https://learn.microsoft.com/en-us/javascript/api/word/word.selection#word-word-selection-getnextrange-member(1)), [getPreviousRange](https://learn.microsoft.com/en-us/javascript/api/word/word.selection#word-word-selection-getpreviousrange-member(1)), [goTo](https://learn.microsoft.com/en-us/javascript/api/word/word.selection#word-word-selection-goto-member(1)), [goToNext](https://learn.microsoft.com/en-us/javascript/api/word/word.selection#word-word-selection-gotonext-member(1)), [goToPrevious](https://learn.microsoft.com/en-us/javascript/api/word/word.selection#word-word-selection-gotoprevious-member(1)), [isEqual](https://learn.microsoft.com/en-us/javascript/api/word/word.selection#word-word-selection-isequal-member(1)), [isInRange](https://learn.microsoft.com/en-us/javascript/api/word/word.selection#word-word-selection-isinrange-member(1)), [isInStory](https://learn.microsoft.com/en-us/javascript/api/word/word.selection#word-word-selection-isinstory-member(1)), [range](https://learn.microsoft.com/en-us/javascript/api/word/word.selection#word-word-selection-range-member)
*   [Word.Table](https://learn.microsoft.com/en-us/javascript/api/word/word.table): [convertToText](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-converttotext-member(1)), [getRange](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-getrange-member(1))
*   [Word.TableOfAuthorities](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofauthorities): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofauthorities#word-word-tableofauthorities-range-member)
*   [Word.TableOfAuthoritiesCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofauthoritiescollection): [add](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofauthoritiescollection#word-word-tableofauthoritiescollection-add-member(1)), [markCitation](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofauthoritiescollection#word-word-tableofauthoritiescollection-markcitation-member(1))
*   [Word.TableOfContents](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofcontents): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofcontents#word-word-tableofcontents-range-member)
*   [Word.TableOfContentsCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofcontentscollection): [add](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofcontentscollection#word-word-tableofcontentscollection-add-member(1)), [markTocEntry](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofcontentscollection#word-word-tableofcontentscollection-marktocentry-member(1))
*   [Word.TableOfFigures](https://learn.microsoft.com/en-us/javascript/api/word/word.tableoffigures): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.tableoffigures#word-word-tableoffigures-range-member)
*   [Word.TableOfFiguresCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tableoffigurescollection): [add](https://learn.microsoft.com/en-us/javascript/api/word/word.tableoffigurescollection#word-word-tableoffigurescollection-add-member(1)), [markTocEntry](https://learn.microsoft.com/en-us/javascript/api/word/word.tableoffigurescollection#word-word-tableoffigurescollection-marktocentry-member(1))
*   [Word.TableRow](https://learn.microsoft.com/en-us/javascript/api/word/word.tablerow): [convertToText](https://learn.microsoft.com/en-us/javascript/api/word/word.tablerow#word-word-tablerow-converttotext-member(1)), [range](https://learn.microsoft.com/en-us/javascript/api/word/word.tablerow#word-word-tablerow-range-member)
*   [Word.TableRowCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tablerowcollection): [convertToText](https://learn.microsoft.com/en-us/javascript/api/word/word.tablerowcollection#word-word-tablerowcollection-converttotext-member(1))
*   [Word.TrackedChange](https://learn.microsoft.com/en-us/javascript/api/word/word.trackedchange): [getRange](https://learn.microsoft.com/en-us/javascript/api/word/word.trackedchange#word-word-trackedchange-getrange-member(1))
*   [Word.View](https://learn.microsoft.com/en-us/javascript/api/word/word.view): [collapseOutline](https://learn.microsoft.com/en-us/javascript/api/word/word.view#word-word-view-collapseoutline-member(1)), [expandOutline](https://learn.microsoft.com/en-us/javascript/api/word/word.view#word-word-view-expandoutline-member(1))
*   [Word.XmlNode](https://learn.microsoft.com/en-us/javascript/api/word/word.xmlnode): [range](https://learn.microsoft.com/en-us/javascript/api/word/word.xmlnode#word-word-xmlnode-range-member)

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-comments.yaml

// Gets the range of the first comment in the selected content.
await Word.run(async (context) => {
  const comment: Word.Comment = context.document.getSelection().getComments().getFirstOrNullObject();
  comment.load("contentRange");
  const range: Word.Range = comment.getRange();
  range.load("text");
  await context.sync();

  if (comment.isNullObject) {
    console.warn("No comments in the selection, so no range to get.");
    return;
  }

  console.log(`Comment location: ${range.text}`);
  const contentRange: Word.CommentContentRange = comment.contentRange;
  console.log("Comment content range:", contentRange);
});
```

[bold](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-bold-member)Specifies whether the range is formatted as bold.
[bold Bidirectional](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-boldbidirectional-member)Specifies whether the range is formatted as bold in a right-to-left language document.
[bookmarks](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-bookmarks-member)Returns a `BookmarkCollection` object that represents all the bookmarks in the range.
[borders](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-borders-member)Returns a `BorderUniversalCollection` object that represents all the borders for the range.
[case](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-case-member)Specifies a `CharacterCase` value that represents the case of the text in the range.
[character Width](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-characterwidth-member)Specifies the character width of the range.
[combine Characters](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-combinecharacters-member)Specifies if the range contains combined characters.
[conflicts](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-conflicts-member)Returns a `ConflictCollection` object that contains all the [Word.Conflict](https://learn.microsoft.com/en-us/javascript/api/word/word.conflict) objects in the range.
[content Controls](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-contentcontrols-member)Gets the collection of `ContentControl` objects in the range.
[context](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-context-member)The request context associated with the object. This connects the add-in's process to the Office host application's process.
[disable Character Space Grid](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-disablecharacterspacegrid-member)Specifies if Microsoft Word ignores the number of characters per line for the corresponding `Range` object.
[editors](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-editors-member)Returns an `EditorCollection` object that represents all the users authorized to modify the range when the document is in protected (read-only) mode.
[emphasis Mark](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-emphasismark-member)Specifies the emphasis mark for a character or designated character string.
[end](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-end-member)Specifies the ending character position of the range.
[endnotes](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-endnotes-member)Gets the collection of endnotes in the range.
[fields](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-fields-member)Gets the collection of `Field` objects in the range.
[fit Text Width](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-fittextwidth-member)Specifies the width (in the current measurement units) in which Microsoft Word fits the text in the current selection or range.
[font](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-font-member)Gets the text format of the range. Use this to get and set font name, size, color, and other properties.
[footnotes](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-footnotes-member)Gets the collection of footnotes in the range.
[frames](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-frames-member)Gets a `FrameCollection` object that represents all the frames in the range.
[grammar Checked](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-grammarchecked-member)Specifies if a grammar check has been run on the range or document.
[has NoProofing](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-hasnoproofing-member)Specifies the proofing status (spelling and grammar checking) of the range.
[highlight Color Index](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-highlightcolorindex-member)Specifies the highlight color for the range.
[horizontal InVertical](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-horizontalinvertical-member)Specifies the formatting for horizontal text set within vertical text.
[hyperlink](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-hyperlink-member)Gets the first hyperlink in the range, or sets a hyperlink on the range. All hyperlinks in the range are deleted when you set a new hyperlink on the range. Use a '#' to separate the address part from the optional location part.
[hyperlinks](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-hyperlinks-member)Returns a `HyperlinkCollection` object that represents all the hyperlinks in the range.
[id](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-id-member)Specifies the ID for the range.
[inline Pictures](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-inlinepictures-member)Gets the collection of `InlinePicture` objects in the range.
[is Empty](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-isempty-member)Checks whether the range length is zero.
[is End OfRow Mark](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-isendofrowmark-member)Gets if the range is collapsed and is located at the end-of-row mark in a table.
[is Text Visible OnScreen](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-istextvisibleonscreen-member)Gets whether the text in the range is visible on the screen.
[italic](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-italic-member)Specifies if the font or range is formatted as italic.
[italic Bidirectional](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-italicbidirectional-member)Specifies if the font or range is formatted as italic (right-to-left languages).
[kana](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-kana-member)Specifies whether the range of Japanese language text is hiragana or katakana.
[language Detected](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-languagedetected-member)Specifies whether Microsoft Word has detected the language of the text in the range.
[language Id](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-languageid-member)Specifies a `LanguageId` value that represents the language for the range.
[language IdFar East](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-languageidfareast-member)Specifies an East Asian language for the range.
[language IdOther](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-languageidother-member)Specifies a language for the range that isn't classified as an East Asian language.
[list Format](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-listformat-member)Returns a `ListFormat` object that represents all the list formatting characteristics of the range.
[lists](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-lists-member)Gets the collection of `List` objects in the range.
[pages](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-pages-member)Gets the collection of pages in the range.
[paragraphs](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-paragraphs-member)Gets the collection of `Paragraph` objects in the range.
[parent Body](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-parentbody-member)Gets the parent body of the range.
[parent Content Control](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-parentcontentcontrol-member)Gets the currently supported content control that contains the range. Throws an `ItemNotFound` error if there isn't a parent content control.
[parent Content Control OrNull Object](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-parentcontentcontrolornullobject-member)Gets the currently supported content control that contains the range. If there isn't a parent content control, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[parent Table](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-parenttable-member)Gets the table that contains the range. Throws an `ItemNotFound` error if it isn't contained in a table.
[parent Table Cell](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-parenttablecell-member)Gets the table cell that contains the range. Throws an `ItemNotFound` error if it isn't contained in a table cell.
[parent Table Cell OrNull Object](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-parenttablecellornullobject-member)Gets the table cell that contains the range. If it isn't contained in a table cell, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[parent Table OrNull Object](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-parenttableornullobject-member)Gets the table that contains the range. If it isn't contained in a table, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[revisions](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-revisions-member)Gets the collection of revisions that represents the tracked changes in the range.
[sections](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-sections-member)Gets the collection of sections in the range.
[shading](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-shading-member)Returns a `ShadingUniversal` object that refers to the shading formatting for the range.
[shapes](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-shapes-member)Gets the collection of `Shape` objects anchored in the range, including both inline and floating shapes. Currently, only the following shapes are supported: text boxes, geometric shapes, groups, pictures, and canvases.
[show All](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-showall-member)Specifies if all nonprinting characters (such as hidden text, tab marks, space marks, and paragraph marks) are displayed.
[spelling Checked](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-spellingchecked-member)Specifies if spelling has been checked throughout the range or document.
[start](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-start-member)Specifies the starting character position of the range.
[story Length](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-storylength-member)Gets the number of characters in the story that contains the range.
[story Type](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-storytype-member)Gets the story type for the range.
[style](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-style-member)Specifies the style name for the range. Use this property for custom styles and localized style names. To use the built-in styles that are portable between locales, see the "styleBuiltIn" property.
[style Built In](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-stylebuiltin-member)Specifies the built-in style name for the range. Use this property for built-in styles that are portable between locales. To use custom styles or localized style names, see the "style" property.
[table Columns](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-tablecolumns-member)Gets a `TableColumnCollection` object that represents all the table columns in the range.
[tables](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-tables-member)Gets the collection of `Table` objects in the range.
[text](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-text-member)Gets the text of the range.
[two Lines InOne](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-twolinesinone-member)Specifies whether Microsoft Word sets two lines of text in one and specifies the characters that enclose the text, if any.
[underline](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-underline-member)Specifies the type of underline applied to the range.

[clear()](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-clear-member(1))Clears the contents of the `Range` object. The user can perform the undo operation on the cleared content.
[compare Location With(range)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-comparelocationwith-member(1))Compares this range's location with another range's location.
[delete()](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-delete-member(1))Deletes the range and its content from the document.
[detect Language()](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-detectlanguage-member(1))Analyzes the range text to determine the language that it's written in.
[expand To(range)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-expandto-member(1))Returns a new range that extends from this range in either direction to cover another range. This range isn't changed. Throws an `ItemNotFound` error if the two ranges don't have a union.
[expand ToOr Null Object(range)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-expandtoornullobject-member(1))Returns a new range that extends from this range in either direction to cover another range. This range isn't changed. If the two ranges don't have a union, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[get Bookmarks(include Hidden, include Adjacent)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-getbookmarks-member(1))Gets the names all bookmarks in or overlapping the range. A bookmark is hidden if its name starts with the underscore character.
[get Comments()](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-getcomments-member(1))Gets comments associated with the range.
[get Content Controls(options)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-getcontentcontrols-member(1))Gets the currently supported content controls in the range.
[get Html()](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-gethtml-member(1))Gets an HTML representation of the `Range` object. When rendered in a web page or HTML viewer, the formatting will be a close, but not exact, match for of the formatting of the document. This method doesn't return the exact same HTML for the same document on different platforms (Windows, Mac, Word on the web, etc.). If you need exact fidelity, or consistency across platforms, use `Range.getOoxml()` and convert the returned XML to HTML.
[get Hyperlink Ranges()](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-gethyperlinkranges-member(1))Gets hyperlink child ranges within the range.
[get Next Text Range(ending Marks, trim Spacing)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-getnexttextrange-member(1))Gets the next text range by using punctuation marks and other ending marks. Throws an `ItemNotFound` error if this text range is the last one.
[get Next Text Range OrNull Object(ending Marks, trim Spacing)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-getnexttextrangeornullobject-member(1))Gets the next text range by using punctuation marks and other ending marks. If this text range is the last one, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[get Ooxml()](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-getooxml-member(1))Gets the OOXML representation of the `Range` object.
[get Range(range Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-getrange-member(1))Clones the `Range` object, or gets the starting or ending point of the range as a new range.
[get Reviewed Text(change Tracking Version)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-getreviewedtext-member(1))Gets reviewed text based on ChangeTrackingVersion selection.
[get Reviewed Text(change Tracking Version)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-getreviewedtext-member(2))Gets reviewed text based on ChangeTrackingVersion selection.
[get Text Ranges(ending Marks, trim Spacing)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-gettextranges-member(1))Gets the text child ranges in the range by using punctuation marks and other ending marks.
[get Tracked Changes()](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-gettrackedchanges-member(1))Gets the collection of the `TrackedChange` objects in the range.
[highlight()](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-highlight-member(1))Highlights the range temporarily without changing document content. To highlight the text permanently, set the range's `font.highlightColor`.
[insert Bookmark(name)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-insertbookmark-member(1))Inserts a bookmark on the range. If a bookmark of the same name exists somewhere, it is deleted first.
[insert Break(break Type, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-insertbreak-member(1))Inserts a break at the specified location in the main document.
[insert Canvas(insert Shape Options)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-insertcanvas-member(1))Inserts a floating canvas in front of text with its anchor at the beginning of the range.
[insert Comment(comment Text)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-insertcomment-member(1))Insert a comment on the range.
[insert Content Control(content Control Type)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-insertcontentcontrol-member(1))Wraps the `Range` object with a content control.
[insert Endnote(insert Text)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-insertendnote-member(1))Inserts an endnote. The endnote reference is placed after the range.
[insert Field(insert Location, field Type, text, remove Formatting)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-insertfield-member(1))Inserts a field at the specified location.
[insert Field(insert Location, field Type, text, remove Formatting)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-insertfield-member(2))Inserts a field at the specified location.
[insert File From Base64(base64File, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-insertfilefrombase64-member(1))Inserts a document at the specified location.
[insert Footnote(insert Text)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-insertfootnote-member(1))Inserts a footnote. The footnote reference is placed after the range.
[insert Geometric Shape(geometric Shape Type, insert Shape Options)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-insertgeometricshape-member(1))Inserts a geometric shape in front of text with its anchor at the beginning of the range.
[insert Geometric Shape(geometric Shape Type, insert Shape Options)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-insertgeometricshape-member(2))Inserts a geometric shape in front of text with its anchor at the beginning of the range.
[insert Html(html, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-inserthtml-member(1))Inserts HTML at the specified location.
[insert Inline Picture From Base64(base64Encoded Image, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-insertinlinepicturefrombase64-member(1))Inserts a picture at the specified location.
[insert Ooxml(ooxml, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-insertooxml-member(1))Inserts OOXML at the specified location.
[insert Paragraph(paragraph Text, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-insertparagraph-member(1))Inserts a paragraph at the specified location.
[insert Picture From Base64(base64Encoded Image, insert Shape Options)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-insertpicturefrombase64-member(1))Inserts a floating picture in front of text with its anchor at the beginning of the range.
[insert Table(row Count, column Count, insert Location, values)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-inserttable-member(1))Inserts a table with the specified number of rows and columns.
[insert Text(text, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-inserttext-member(1))Inserts text at the specified location.
[insert Text Box(text, insert Shape Options)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-inserttextbox-member(1))Inserts a floating text box in front of text with its anchor at the beginning of the range.
[intersect With(range)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-intersectwith-member(1))Returns a new range as the intersection of this range with another range. This range isn't changed. Throws an `ItemNotFound` error if the two ranges aren't overlapped or adjacent.
[intersect With OrNull Object(range)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-intersectwithornullobject-member(1))Returns a new range as the intersection of this range with another range. This range isn't changed. If the two ranges aren't overlapped or adjacent, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[load(options)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-load-member(1))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[load(property Names)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-load-member(2))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[load(property Names And Paths)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-load-member(3))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[remove Highlight()](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-removehighlight-member(1))Removes the highlight added by the `highlight` method if any.
[search(search Text, search Options)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-search-member(1))Performs a search with the specified search options on the scope of the `Range` object. The search results are a collection of `Range` objects.
[select(selection Mode)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-select-member(1))Selects and navigates the Word UI to the range.
[select(selection Mode)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-select-member(2))Selects and navigates the Word UI to the range.
[set(properties, options)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-set-member(1))Sets multiple properties of an object at the same time. You can pass either a plain object with the appropriate properties, or another API object of the same type.
[set(properties)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-set-member(2))Sets multiple properties on the object at the same time, based on an existing loaded object.
[split(delimiters, multi Paragraphs, trim Delimiters, trim Spacing)](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-split-member(1))Splits the range into child ranges by using delimiters.
[toJSON()](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-tojson-member(1))Overrides the JavaScript `toJSON()` method in order to provide more useful output when an API object is passed to `JSON.stringify()`. (`JSON.stringify`, in turn, calls the `toJSON` method of the object that's passed to it.) Whereas the original `Word.Range` object is an API object, the `toJSON` method returns a plain JavaScript object (typed as `Word.Interfaces.RangeData`) that contains shallow copies of any loaded child properties from the original object.
[track()](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-track-member(1))Track the object for automatic adjustment based on surrounding changes in the document. This call is a shorthand for [context.trackedObjects.add(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). If you're using this object across `.sync` calls and outside the sequential execution of a ".run" batch, and get an "InvalidObjectPath" error when setting a property or invoking a method on the object, you need to add the object to the tracked object collection when the object was first created. If this object is part of a collection, you should also track the parent collection.
[untrack()](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-untrack-member(1))Release the memory associated with this object, if it has previously been tracked. This call is shorthand for [context.trackedObjects.remove(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). Having many tracked objects slows down the host application, so please remember to free any objects you add, once you're done using them. You'll need to call `context.sync()` before the memory release takes effect.

[on Comment Added](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-oncommentadded-member)Occurs when new comments are added.
[on Comment Changed](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-oncommentchanged-member)Occurs when a comment or its reply is changed.
[on Comment Deselected](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-oncommentdeselected-member)Occurs when a comment is deselected.
[on Comment Selected](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-oncommentselected-member)Occurs when a comment is selected.

Specifies whether the range is formatted as bold in a right-to-left language document.

`readonly boldBidirectional: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Returns a `BookmarkCollection` object that represents all the bookmarks in the range.

`readonly bookmarks: Word.BookmarkCollection;`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Returns a `BorderUniversalCollection` object that represents all the borders for the range.

`readonly borders: Word.BorderUniversalCollection;`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies a `CharacterCase` value that represents the case of the text in the range.

`case: Word.CharacterCase | "Next" | "Lower" | "Upper" | "TitleWord" | "TitleSentence" | "Toggle" | "HalfWidth" | "FullWidth" | "Katakana" | "Hiragana";`
#### Property Value

[Word.CharacterCase](https://learn.microsoft.com/en-us/javascript/api/word/word.charactercase) | "Next" | "Lower" | "Upper" | "TitleWord" | "TitleSentence" | "Toggle" | "HalfWidth" | "FullWidth" | "Katakana" | "Hiragana"

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the character width of the range.

`characterWidth: Word.CharacterWidth | "Half" | "Full";`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies if the range contains combined characters.

`combineCharacters: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of `ContentControl` objects in the range.

`readonly contentControls: Word.ContentControlCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

The request context associated with the object. This connects the add-in's process to the Office host application's process.

`context: RequestContext;`
#### Property Value

Specifies if Microsoft Word ignores the number of characters per line for the corresponding `Range` object.

`readonly disableCharacterSpaceGrid: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Returns an `EditorCollection` object that represents all the users authorized to modify the range when the document is in protected (read-only) mode.

`readonly editors: Word.EditorCollection;`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the emphasis mark for a character or designated character string.

`readonly emphasisMark: Word.EmphasisMark | "None" | "OverSolidCircle" | "OverComma" | "OverWhiteCircle" | "UnderSolidCircle";`
#### Property Value

[Word.EmphasisMark](https://learn.microsoft.com/en-us/javascript/api/word/word.emphasismark) | "None" | "OverSolidCircle" | "OverComma" | "OverWhiteCircle" | "UnderSolidCircle"

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of endnotes in the range.

`readonly endnotes: Word.NoteItemCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of `Field` objects in the range.

`readonly fields: Word.FieldCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the width (in the current measurement units) in which Microsoft Word fits the text in the current selection or range.

`fitTextWidth: number;`
#### Property Value

number

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the text format of the range. Use this to get and set font name, size, color, and other properties.

`readonly font: Word.Font;`
#### Property Value

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of footnotes in the range.

`readonly footnotes: Word.NoteItemCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-footnotes.yaml

// Gets the footnotes in the selected document range.
await Word.run(async (context) => {
  const footnotes: Word.NoteItemCollection = context.document.getSelection().footnotes;
  footnotes.load("length");
  await context.sync();

  console.log("Number of footnotes in the selected range: " + footnotes.items.length);
});
```

Gets a `FrameCollection` object that represents all the frames in the range.

`readonly frames: Word.FrameCollection;`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies if a grammar check has been run on the range or document.

`grammarChecked: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the proofing status (spelling and grammar checking) of the range.

`hasNoProofing: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the highlight color for the range.

`readonly highlightColorIndex: Word.ColorIndex | "Auto" | "Black" | "Blue" | "Turquoise" | "BrightGreen" | "Pink" | "Red" | "Yellow" | "White" | "DarkBlue" | "Teal" | "Green" | "Violet" | "DarkRed" | "DarkYellow" | "Gray50" | "Gray25" | "ClassicRed" | "ClassicBlue" | "ByAuthor";`
#### Property Value

[Word.ColorIndex](https://learn.microsoft.com/en-us/javascript/api/word/word.colorindex) | "Auto" | "Black" | "Blue" | "Turquoise" | "BrightGreen" | "Pink" | "Red" | "Yellow" | "White" | "DarkBlue" | "Teal" | "Green" | "Violet" | "DarkRed" | "DarkYellow" | "Gray50" | "Gray25" | "ClassicRed" | "ClassicBlue" | "ByAuthor"

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the formatting for horizontal text set within vertical text.

`horizontalInVertical: Word.HorizontalInVerticalType | "None" | "FitInLine" | "ResizeLine";`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the first hyperlink in the range, or sets a hyperlink on the range. All hyperlinks in the range are deleted when you set a new hyperlink on the range. Use a '#' to separate the address part from the optional location part.

`hyperlink: string;`
#### Property Value

string

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Returns a `HyperlinkCollection` object that represents all the hyperlinks in the range.

`readonly hyperlinks: Word.HyperlinkCollection;`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of `InlinePicture` objects in the range.

`readonly inlinePictures: Word.InlinePictureCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Checks whether the range length is zero.

`readonly isEmpty: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets if the range is collapsed and is located at the end-of-row mark in a table.

`readonly isEndOfRowMark: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets whether the text in the range is visible on the screen.

`readonly isTextVisibleOnScreen: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies if the font or range is formatted as italic.

`readonly italic: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies if the font or range is formatted as italic (right-to-left languages).

`readonly italicBidirectional: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies whether the range of Japanese language text is hiragana or katakana.

`kana: Word.Kana | "Katakana" | "Hiragana";`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies whether Microsoft Word has detected the language of the text in the range.

`languageDetected: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies a `LanguageId` value that represents the language for the range.

`languageId: Word.LanguageId | "Afrikaans" | "Albanian" | "Amharic" | "Arabic" | "ArabicAlgeria" | "ArabicBahrain" | "ArabicEgypt" | "ArabicIraq" | "ArabicJordan" | "ArabicKuwait" | "ArabicLebanon" | "ArabicLibya" | "ArabicMorocco" | "ArabicOman" | "ArabicQatar" | "ArabicSyria" | "ArabicTunisia" | "ArabicUAE" | "ArabicYemen" | "Armenian" | "Assamese" | "AzeriCyrillic" | "AzeriLatin" | "Basque" | "BelgianDutch" | "BelgianFrench" | "Bengali" | "Bulgarian" | "Burmese" | "Belarusian" | "Catalan" | "Cherokee" | "ChineseHongKongSAR" | "ChineseMacaoSAR" | "ChineseSingapore" | "Croatian" | "Czech" | "Danish" | "Divehi" | "Dutch" | "Edo" | "EnglishAUS" | "EnglishBelize" | "EnglishCanadian" | "EnglishCaribbean" | "EnglishIndonesia" | "EnglishIreland" | "EnglishJamaica" | "EnglishNewZealand" | "EnglishPhilippines" | "EnglishSouthAfrica" | "EnglishTrinidadTobago" | "EnglishUK" | "EnglishUS" | "EnglishZimbabwe" | "Estonian" | "Faeroese" | "Filipino" | "Finnish" | "French" | "FrenchCameroon" | "FrenchCanadian" | "FrenchCongoDRC" | "FrenchCotedIvoire" | "FrenchHaiti" | "FrenchLuxembourg" | "FrenchMali" | "FrenchMonaco" | "FrenchMorocco" | "FrenchReunion" | "FrenchSenegal" | "FrenchWestIndies" | "FrisianNetherlands" | "Fulfulde" | "GaelicIreland" | "GaelicScotland" | "Galician" | "Georgian" | "German" | "GermanAustria" | "GermanLiechtenstein" | "GermanLuxembourg" | "Greek" | "Guarani" | "Gujarati" | "Hausa" | "Hawaiian" | "Hebrew" | "Hindi" | "Hungarian" | "Ibibio" | "Icelandic" | "Igbo" | "Indonesian" | "Inuktitut" | "Italian" | "Japanese" | "Kannada" | "Kanuri" | "Kashmiri" | "Kazakh" | "Khmer" | "Kirghiz" | "Konkani" | "Korean" | "Kyrgyz" | "LanguageNone" | "Lao" | "Latin" | "Latvian" | "Lithuanian" | "MacedonianFYROM" | "Malayalam" | "MalayBruneiDarussalam" | "Malaysian" | "Maltese" | "Manipuri" | "Marathi" | "MexicanSpanish" | "Mongolian" | "Nepali" | "NoProofing" | "NorwegianBokmol" | "NorwegianNynorsk" | "Oriya" | "Oromo" | "Pashto" | "Persian" | "Polish" | "Portuguese" | "PortugueseBrazil" | "Punjabi" | "RhaetoRomanic" | "Romanian" | "RomanianMoldova" | "Russian" | "RussianMoldova" | "SamiLappish" | "Sanskrit" | "SerbianCyrillic" | "SerbianLatin" | "Sesotho" | "SimplifiedChinese" | "Sindhi" | "SindhiPakistan" | "Sinhalese" | "Slovak" | "Slovenian" | "Somali" | "Sorbian" | "Spanish" | "SpanishArgentina" | "SpanishBolivia" | "SpanishChile" | "SpanishColombia" | "SpanishCostaRica" | "SpanishDominicanRepublic" | "SpanishEcuador" | "SpanishElSalvador" | "SpanishGuatemala" | "SpanishHonduras" | "SpanishModernSort" | "SpanishNicaragua" | "SpanishPanama" | "SpanishParaguay" | "SpanishPeru" | "SpanishPuertoRico" | "SpanishUruguay" | "SpanishVenezuela" | "Sutu" | "Swahili" | "Swedish" | "SwedishFinland" | "SwissFrench" | "SwissGerman" | "SwissItalian" | "Syriac" | "Tajik" | "Tamazight" | "TamazightLatin" | "Tamil" | "Tatar" | "Telugu" | "Thai" | "Tibetan" | "TigrignaEritrea" | "TigrignaEthiopic" | "TraditionalChinese" | "Tsonga" | "Tswana" | "Turkish" | "Turkmen" | "Ukrainian" | "Urdu" | "UzbekCyrillic" | "UzbekLatin" | "Venda" | "Vietnamese" | "Welsh" | "Xhosa" | "Yi" | "Yiddish" | "Yoruba" | "Zulu";`
#### Property Value

[Word.LanguageId](https://learn.microsoft.com/en-us/javascript/api/word/word.languageid) | "Afrikaans" | "Albanian" | "Amharic" | "Arabic" | "ArabicAlgeria" | "ArabicBahrain" | "ArabicEgypt" | "ArabicIraq" | "ArabicJordan" | "ArabicKuwait" | "ArabicLebanon" | "ArabicLibya" | "ArabicMorocco" | "ArabicOman" | "ArabicQatar" | "ArabicSyria" | "ArabicTunisia" | "ArabicUAE" | "ArabicYemen" | "Armenian" | "Assamese" | "AzeriCyrillic" | "AzeriLatin" | "Basque" | "BelgianDutch" | "BelgianFrench" | "Bengali" | "Bulgarian" | "Burmese" | "Belarusian" | "Catalan" | "Cherokee" | "ChineseHongKongSAR" | "ChineseMacaoSAR" | "ChineseSingapore" | "Croatian" | "Czech" | "Danish" | "Divehi" | "Dutch" | "Edo" | "EnglishAUS" | "EnglishBelize" | "EnglishCanadian" | "EnglishCaribbean" | "EnglishIndonesia" | "EnglishIreland" | "EnglishJamaica" | "EnglishNewZealand" | "EnglishPhilippines" | "EnglishSouthAfrica" | "EnglishTrinidadTobago" | "EnglishUK" | "EnglishUS" | "EnglishZimbabwe" | "Estonian" | "Faeroese" | "Filipino" | "Finnish" | "French" | "FrenchCameroon" | "FrenchCanadian" | "FrenchCongoDRC" | "FrenchCotedIvoire" | "FrenchHaiti" | "FrenchLuxembourg" | "FrenchMali" | "FrenchMonaco" | "FrenchMorocco" | "FrenchReunion" | "FrenchSenegal" | "FrenchWestIndies" | "FrisianNetherlands" | "Fulfulde" | "GaelicIreland" | "GaelicScotland" | "Galician" | "Georgian" | "German" | "GermanAustria" | "GermanLiechtenstein" | "GermanLuxembourg" | "Greek" | "Guarani" | "Gujarati" | "Hausa" | "Hawaiian" | "Hebrew" | "Hindi" | "Hungarian" | "Ibibio" | "Icelandic" | "Igbo" | "Indonesian" | "Inuktitut" | "Italian" | "Japanese" | "Kannada" | "Kanuri" | "Kashmiri" | "Kazakh" | "Khmer" | "Kirghiz" | "Konkani" | "Korean" | "Kyrgyz" | "LanguageNone" | "Lao" | "Latin" | "Latvian" | "Lithuanian" | "MacedonianFYROM" | "Malayalam" | "MalayBruneiDarussalam" | "Malaysian" | "Maltese" | "Manipuri" | "Marathi" | "MexicanSpanish" | "Mongolian" | "Nepali" | "NoProofing" | "NorwegianBokmol" | "NorwegianNynorsk" | "Oriya" | "Oromo" | "Pashto" | "Persian" | "Polish" | "Portuguese" | "PortugueseBrazil" | "Punjabi" | "RhaetoRomanic" | "Romanian" | "RomanianMoldova" | "Russian" | "RussianMoldova" | "SamiLappish" | "Sanskrit" | "SerbianCyrillic" | "SerbianLatin" | "Sesotho" | "SimplifiedChinese" | "Sindhi" | "SindhiPakistan" | "Sinhalese" | "Slovak" | "Slovenian" | "Somali" | "Sorbian" | "Spanish" | "SpanishArgentina" | "SpanishBolivia" | "SpanishChile" | "SpanishColombia" | "SpanishCostaRica" | "SpanishDominicanRepublic" | "SpanishEcuador" | "SpanishElSalvador" | "SpanishGuatemala" | "SpanishHonduras" | "SpanishModernSort" | "SpanishNicaragua" | "SpanishPanama" | "SpanishParaguay" | "SpanishPeru" | "SpanishPuertoRico" | "SpanishUruguay" | "SpanishVenezuela" | "Sutu" | "Swahili" | "Swedish" | "SwedishFinland" | "SwissFrench" | "SwissGerman" | "SwissItalian" | "Syriac" | "Tajik" | "Tamazight" | "TamazightLatin" | "Tamil" | "Tatar" | "Telugu" | "Thai" | "Tibetan" | "TigrignaEritrea" | "TigrignaEthiopic" | "TraditionalChinese" | "Tsonga" | "Tswana" | "Turkish" | "Turkmen" | "Ukrainian" | "Urdu" | "UzbekCyrillic" | "UzbekLatin" | "Venda" | "Vietnamese" | "Welsh" | "Xhosa" | "Yi" | "Yiddish" | "Yoruba" | "Zulu"

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies an East Asian language for the range.

`languageIdFarEast: Word.LanguageId | "Afrikaans" | "Albanian" | "Amharic" | "Arabic" | "ArabicAlgeria" | "ArabicBahrain" | "ArabicEgypt" | "ArabicIraq" | "ArabicJordan" | "ArabicKuwait" | "ArabicLebanon" | "ArabicLibya" | "ArabicMorocco" | "ArabicOman" | "ArabicQatar" | "ArabicSyria" | "ArabicTunisia" | "ArabicUAE" | "ArabicYemen" | "Armenian" | "Assamese" | "AzeriCyrillic" | "AzeriLatin" | "Basque" | "BelgianDutch" | "BelgianFrench" | "Bengali" | "Bulgarian" | "Burmese" | "Belarusian" | "Catalan" | "Cherokee" | "ChineseHongKongSAR" | "ChineseMacaoSAR" | "ChineseSingapore" | "Croatian" | "Czech" | "Danish" | "Divehi" | "Dutch" | "Edo" | "EnglishAUS" | "EnglishBelize" | "EnglishCanadian" | "EnglishCaribbean" | "EnglishIndonesia" | "EnglishIreland" | "EnglishJamaica" | "EnglishNewZealand" | "EnglishPhilippines" | "EnglishSouthAfrica" | "EnglishTrinidadTobago" | "EnglishUK" | "EnglishUS" | "EnglishZimbabwe" | "Estonian" | "Faeroese" | "Filipino" | "Finnish" | "French" | "FrenchCameroon" | "FrenchCanadian" | "FrenchCongoDRC" | "FrenchCotedIvoire" | "FrenchHaiti" | "FrenchLuxembourg" | "FrenchMali" | "FrenchMonaco" | "FrenchMorocco" | "FrenchReunion" | "FrenchSenegal" | "FrenchWestIndies" | "FrisianNetherlands" | "Fulfulde" | "GaelicIreland" | "GaelicScotland" | "Galician" | "Georgian" | "German" | "GermanAustria" | "GermanLiechtenstein" | "GermanLuxembourg" | "Greek" | "Guarani" | "Gujarati" | "Hausa" | "Hawaiian" | "Hebrew" | "Hindi" | "Hungarian" | "Ibibio" | "Icelandic" | "Igbo" | "Indonesian" | "Inuktitut" | "Italian" | "Japanese" | "Kannada" | "Kanuri" | "Kashmiri" | "Kazakh" | "Khmer" | "Kirghiz" | "Konkani" | "Korean" | "Kyrgyz" | "LanguageNone" | "Lao" | "Latin" | "Latvian" | "Lithuanian" | "MacedonianFYROM" | "Malayalam" | "MalayBruneiDarussalam" | "Malaysian" | "Maltese" | "Manipuri" | "Marathi" | "MexicanSpanish" | "Mongolian" | "Nepali" | "NoProofing" | "NorwegianBokmol" | "NorwegianNynorsk" | "Oriya" | "Oromo" | "Pashto" | "Persian" | "Polish" | "Portuguese" | "PortugueseBrazil" | "Punjabi" | "RhaetoRomanic" | "Romanian" | "RomanianMoldova" | "Russian" | "RussianMoldova" | "SamiLappish" | "Sanskrit" | "SerbianCyrillic" | "SerbianLatin" | "Sesotho" | "SimplifiedChinese" | "Sindhi" | "SindhiPakistan" | "Sinhalese" | "Slovak" | "Slovenian" | "Somali" | "Sorbian" | "Spanish" | "SpanishArgentina" | "SpanishBolivia" | "SpanishChile" | "SpanishColombia" | "SpanishCostaRica" | "SpanishDominicanRepublic" | "SpanishEcuador" | "SpanishElSalvador" | "SpanishGuatemala" | "SpanishHonduras" | "SpanishModernSort" | "SpanishNicaragua" | "SpanishPanama" | "SpanishParaguay" | "SpanishPeru" | "SpanishPuertoRico" | "SpanishUruguay" | "SpanishVenezuela" | "Sutu" | "Swahili" | "Swedish" | "SwedishFinland" | "SwissFrench" | "SwissGerman" | "SwissItalian" | "Syriac" | "Tajik" | "Tamazight" | "TamazightLatin" | "Tamil" | "Tatar" | "Telugu" | "Thai" | "Tibetan" | "TigrignaEritrea" | "TigrignaEthiopic" | "TraditionalChinese" | "Tsonga" | "Tswana" | "Turkish" | "Turkmen" | "Ukrainian" | "Urdu" | "UzbekCyrillic" | "UzbekLatin" | "Venda" | "Vietnamese" | "Welsh" | "Xhosa" | "Yi" | "Yiddish" | "Yoruba" | "Zulu";`
#### Property Value

[Word.LanguageId](https://learn.microsoft.com/en-us/javascript/api/word/word.languageid) | "Afrikaans" | "Albanian" | "Amharic" | "Arabic" | "ArabicAlgeria" | "ArabicBahrain" | "ArabicEgypt" | "ArabicIraq" | "ArabicJordan" | "ArabicKuwait" | "ArabicLebanon" | "ArabicLibya" | "ArabicMorocco" | "ArabicOman" | "ArabicQatar" | "ArabicSyria" | "ArabicTunisia" | "ArabicUAE" | "ArabicYemen" | "Armenian" | "Assamese" | "AzeriCyrillic" | "AzeriLatin" | "Basque" | "BelgianDutch" | "BelgianFrench" | "Bengali" | "Bulgarian" | "Burmese" | "Belarusian" | "Catalan" | "Cherokee" | "ChineseHongKongSAR" | "ChineseMacaoSAR" | "ChineseSingapore" | "Croatian" | "Czech" | "Danish" | "Divehi" | "Dutch" | "Edo" | "EnglishAUS" | "EnglishBelize" | "EnglishCanadian" | "EnglishCaribbean" | "EnglishIndonesia" | "EnglishIreland" | "EnglishJamaica" | "EnglishNewZealand" | "EnglishPhilippines" | "EnglishSouthAfrica" | "EnglishTrinidadTobago" | "EnglishUK" | "EnglishUS" | "EnglishZimbabwe" | "Estonian" | "Faeroese" | "Filipino" | "Finnish" | "French" | "FrenchCameroon" | "FrenchCanadian" | "FrenchCongoDRC" | "FrenchCotedIvoire" | "FrenchHaiti" | "FrenchLuxembourg" | "FrenchMali" | "FrenchMonaco" | "FrenchMorocco" | "FrenchReunion" | "FrenchSenegal" | "FrenchWestIndies" | "FrisianNetherlands" | "Fulfulde" | "GaelicIreland" | "GaelicScotland" | "Galician" | "Georgian" | "German" | "GermanAustria" | "GermanLiechtenstein" | "GermanLuxembourg" | "Greek" | "Guarani" | "Gujarati" | "Hausa" | "Hawaiian" | "Hebrew" | "Hindi" | "Hungarian" | "Ibibio" | "Icelandic" | "Igbo" | "Indonesian" | "Inuktitut" | "Italian" | "Japanese" | "Kannada" | "Kanuri" | "Kashmiri" | "Kazakh" | "Khmer" | "Kirghiz" | "Konkani" | "Korean" | "Kyrgyz" | "LanguageNone" | "Lao" | "Latin" | "Latvian" | "Lithuanian" | "MacedonianFYROM" | "Malayalam" | "MalayBruneiDarussalam" | "Malaysian" | "Maltese" | "Manipuri" | "Marathi" | "MexicanSpanish" | "Mongolian" | "Nepali" | "NoProofing" | "NorwegianBokmol" | "NorwegianNynorsk" | "Oriya" | "Oromo" | "Pashto" | "Persian" | "Polish" | "Portuguese" | "PortugueseBrazil" | "Punjabi" | "RhaetoRomanic" | "Romanian" | "RomanianMoldova" | "Russian" | "RussianMoldova" | "SamiLappish" | "Sanskrit" | "SerbianCyrillic" | "SerbianLatin" | "Sesotho" | "SimplifiedChinese" | "Sindhi" | "SindhiPakistan" | "Sinhalese" | "Slovak" | "Slovenian" | "Somali" | "Sorbian" | "Spanish" | "SpanishArgentina" | "SpanishBolivia" | "SpanishChile" | "SpanishColombia" | "SpanishCostaRica" | "SpanishDominicanRepublic" | "SpanishEcuador" | "SpanishElSalvador" | "SpanishGuatemala" | "SpanishHonduras" | "SpanishModernSort" | "SpanishNicaragua" | "SpanishPanama" | "SpanishParaguay" | "SpanishPeru" | "SpanishPuertoRico" | "SpanishUruguay" | "SpanishVenezuela" | "Sutu" | "Swahili" | "Swedish" | "SwedishFinland" | "SwissFrench" | "SwissGerman" | "SwissItalian" | "Syriac" | "Tajik" | "Tamazight" | "TamazightLatin" | "Tamil" | "Tatar" | "Telugu" | "Thai" | "Tibetan" | "TigrignaEritrea" | "TigrignaEthiopic" | "TraditionalChinese" | "Tsonga" | "Tswana" | "Turkish" | "Turkmen" | "Ukrainian" | "Urdu" | "UzbekCyrillic" | "UzbekLatin" | "Venda" | "Vietnamese" | "Welsh" | "Xhosa" | "Yi" | "Yiddish" | "Yoruba" | "Zulu"

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies a language for the range that isn't classified as an East Asian language.

`languageIdOther: Word.LanguageId | "Afrikaans" | "Albanian" | "Amharic" | "Arabic" | "ArabicAlgeria" | "ArabicBahrain" | "ArabicEgypt" | "ArabicIraq" | "ArabicJordan" | "ArabicKuwait" | "ArabicLebanon" | "ArabicLibya" | "ArabicMorocco" | "ArabicOman" | "ArabicQatar" | "ArabicSyria" | "ArabicTunisia" | "ArabicUAE" | "ArabicYemen" | "Armenian" | "Assamese" | "AzeriCyrillic" | "AzeriLatin" | "Basque" | "BelgianDutch" | "BelgianFrench" | "Bengali" | "Bulgarian" | "Burmese" | "Belarusian" | "Catalan" | "Cherokee" | "ChineseHongKongSAR" | "ChineseMacaoSAR" | "ChineseSingapore" | "Croatian" | "Czech" | "Danish" | "Divehi" | "Dutch" | "Edo" | "EnglishAUS" | "EnglishBelize" | "EnglishCanadian" | "EnglishCaribbean" | "EnglishIndonesia" | "EnglishIreland" | "EnglishJamaica" | "EnglishNewZealand" | "EnglishPhilippines" | "EnglishSouthAfrica" | "EnglishTrinidadTobago" | "EnglishUK" | "EnglishUS" | "EnglishZimbabwe" | "Estonian" | "Faeroese" | "Filipino" | "Finnish" | "French" | "FrenchCameroon" | "FrenchCanadian" | "FrenchCongoDRC" | "FrenchCotedIvoire" | "FrenchHaiti" | "FrenchLuxembourg" | "FrenchMali" | "FrenchMonaco" | "FrenchMorocco" | "FrenchReunion" | "FrenchSenegal" | "FrenchWestIndies" | "FrisianNetherlands" | "Fulfulde" | "GaelicIreland" | "GaelicScotland" | "Galician" | "Georgian" | "German" | "GermanAustria" | "GermanLiechtenstein" | "GermanLuxembourg" | "Greek" | "Guarani" | "Gujarati" | "Hausa" | "Hawaiian" | "Hebrew" | "Hindi" | "Hungarian" | "Ibibio" | "Icelandic" | "Igbo" | "Indonesian" | "Inuktitut" | "Italian" | "Japanese" | "Kannada" | "Kanuri" | "Kashmiri" | "Kazakh" | "Khmer" | "Kirghiz" | "Konkani" | "Korean" | "Kyrgyz" | "LanguageNone" | "Lao" | "Latin" | "Latvian" | "Lithuanian" | "MacedonianFYROM" | "Malayalam" | "MalayBruneiDarussalam" | "Malaysian" | "Maltese" | "Manipuri" | "Marathi" | "MexicanSpanish" | "Mongolian" | "Nepali" | "NoProofing" | "NorwegianBokmol" | "NorwegianNynorsk" | "Oriya" | "Oromo" | "Pashto" | "Persian" | "Polish" | "Portuguese" | "PortugueseBrazil" | "Punjabi" | "RhaetoRomanic" | "Romanian" | "RomanianMoldova" | "Russian" | "RussianMoldova" | "SamiLappish" | "Sanskrit" | "SerbianCyrillic" | "SerbianLatin" | "Sesotho" | "SimplifiedChinese" | "Sindhi" | "SindhiPakistan" | "Sinhalese" | "Slovak" | "Slovenian" | "Somali" | "Sorbian" | "Spanish" | "SpanishArgentina" | "SpanishBolivia" | "SpanishChile" | "SpanishColombia" | "SpanishCostaRica" | "SpanishDominicanRepublic" | "SpanishEcuador" | "SpanishElSalvador" | "SpanishGuatemala" | "SpanishHonduras" | "SpanishModernSort" | "SpanishNicaragua" | "SpanishPanama" | "SpanishParaguay" | "SpanishPeru" | "SpanishPuertoRico" | "SpanishUruguay" | "SpanishVenezuela" | "Sutu" | "Swahili" | "Swedish" | "SwedishFinland" | "SwissFrench" | "SwissGerman" | "SwissItalian" | "Syriac" | "Tajik" | "Tamazight" | "TamazightLatin" | "Tamil" | "Tatar" | "Telugu" | "Thai" | "Tibetan" | "TigrignaEritrea" | "TigrignaEthiopic" | "TraditionalChinese" | "Tsonga" | "Tswana" | "Turkish" | "Turkmen" | "Ukrainian" | "Urdu" | "UzbekCyrillic" | "UzbekLatin" | "Venda" | "Vietnamese" | "Welsh" | "Xhosa" | "Yi" | "Yiddish" | "Yoruba" | "Zulu";`
#### Property Value

[Word.LanguageId](https://learn.microsoft.com/en-us/javascript/api/word/word.languageid) | "Afrikaans" | "Albanian" | "Amharic" | "Arabic" | "ArabicAlgeria" | "ArabicBahrain" | "ArabicEgypt" | "ArabicIraq" | "ArabicJordan" | "ArabicKuwait" | "ArabicLebanon" | "ArabicLibya" | "ArabicMorocco" | "ArabicOman" | "ArabicQatar" | "ArabicSyria" | "ArabicTunisia" | "ArabicUAE" | "ArabicYemen" | "Armenian" | "Assamese" | "AzeriCyrillic" | "AzeriLatin" | "Basque" | "BelgianDutch" | "BelgianFrench" | "Bengali" | "Bulgarian" | "Burmese" | "Belarusian" | "Catalan" | "Cherokee" | "ChineseHongKongSAR" | "ChineseMacaoSAR" | "ChineseSingapore" | "Croatian" | "Czech" | "Danish" | "Divehi" | "Dutch" | "Edo" | "EnglishAUS" | "EnglishBelize" | "EnglishCanadian" | "EnglishCaribbean" | "EnglishIndonesia" | "EnglishIreland" | "EnglishJamaica" | "EnglishNewZealand" | "EnglishPhilippines" | "EnglishSouthAfrica" | "EnglishTrinidadTobago" | "EnglishUK" | "EnglishUS" | "EnglishZimbabwe" | "Estonian" | "Faeroese" | "Filipino" | "Finnish" | "French" | "FrenchCameroon" | "FrenchCanadian" | "FrenchCongoDRC" | "FrenchCotedIvoire" | "FrenchHaiti" | "FrenchLuxembourg" | "FrenchMali" | "FrenchMonaco" | "FrenchMorocco" | "FrenchReunion" | "FrenchSenegal" | "FrenchWestIndies" | "FrisianNetherlands" | "Fulfulde" | "GaelicIreland" | "GaelicScotland" | "Galician" | "Georgian" | "German" | "GermanAustria" | "GermanLiechtenstein" | "GermanLuxembourg" | "Greek" | "Guarani" | "Gujarati" | "Hausa" | "Hawaiian" | "Hebrew" | "Hindi" | "Hungarian" | "Ibibio" | "Icelandic" | "Igbo" | "Indonesian" | "Inuktitut" | "Italian" | "Japanese" | "Kannada" | "Kanuri" | "Kashmiri" | "Kazakh" | "Khmer" | "Kirghiz" | "Konkani" | "Korean" | "Kyrgyz" | "LanguageNone" | "Lao" | "Latin" | "Latvian" | "Lithuanian" | "MacedonianFYROM" | "Malayalam" | "MalayBruneiDarussalam" | "Malaysian" | "Maltese" | "Manipuri" | "Marathi" | "MexicanSpanish" | "Mongolian" | "Nepali" | "NoProofing" | "NorwegianBokmol" | "NorwegianNynorsk" | "Oriya" | "Oromo" | "Pashto" | "Persian" | "Polish" | "Portuguese" | "PortugueseBrazil" | "Punjabi" | "RhaetoRomanic" | "Romanian" | "RomanianMoldova" | "Russian" | "RussianMoldova" | "SamiLappish" | "Sanskrit" | "SerbianCyrillic" | "SerbianLatin" | "Sesotho" | "SimplifiedChinese" | "Sindhi" | "SindhiPakistan" | "Sinhalese" | "Slovak" | "Slovenian" | "Somali" | "Sorbian" | "Spanish" | "SpanishArgentina" | "SpanishBolivia" | "SpanishChile" | "SpanishColombia" | "SpanishCostaRica" | "SpanishDominicanRepublic" | "SpanishEcuador" | "SpanishElSalvador" | "SpanishGuatemala" | "SpanishHonduras" | "SpanishModernSort" | "SpanishNicaragua" | "SpanishPanama" | "SpanishParaguay" | "SpanishPeru" | "SpanishPuertoRico" | "SpanishUruguay" | "SpanishVenezuela" | "Sutu" | "Swahili" | "Swedish" | "SwedishFinland" | "SwissFrench" | "SwissGerman" | "SwissItalian" | "Syriac" | "Tajik" | "Tamazight" | "TamazightLatin" | "Tamil" | "Tatar" | "Telugu" | "Thai" | "Tibetan" | "TigrignaEritrea" | "TigrignaEthiopic" | "TraditionalChinese" | "Tsonga" | "Tswana" | "Turkish" | "Turkmen" | "Ukrainian" | "Urdu" | "UzbekCyrillic" | "UzbekLatin" | "Venda" | "Vietnamese" | "Welsh" | "Xhosa" | "Yi" | "Yiddish" | "Yoruba" | "Zulu"

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Returns a `ListFormat` object that represents all the list formatting characteristics of the range.

`readonly listFormat: Word.ListFormat;`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/20-lists/format-list-range.yaml

// Gets the range covering the entire body and reads list formatting properties.
await Word.run(async (context) => {
  const bodyRange: Word.Range = context.document.body.getRange();
  const listFormat: Word.ListFormat = bodyRange.listFormat;
  listFormat.load("isSingleList, listType, listLevelNumber, listString, listValue");
  await context.sync();

  console.log("List format info for the body range:");
  console.log(`- Is single list: ${listFormat.isSingleList}`);
  console.log(`- List type: ${listFormat.listType}`);
  console.log(`- List level number (first paragraph): ${listFormat.listLevelNumber}`);
  console.log(`- List string (first paragraph): "${listFormat.listString}"`);
  console.log(`- List value (first paragraph): ${listFormat.listValue}`);
});
```

Gets the collection of `List` objects in the range.

`readonly lists: Word.ListCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of `Paragraph` objects in the range.

`readonly paragraphs: Word.ParagraphCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Important: For requirement sets 1.1 and 1.2, paragraphs in tables wholly contained within this range aren't returned. From requirement set 1.3, paragraphs in such tables are also returned.

Gets the parent body of the range.

`readonly parentBody: Word.Body;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the currently supported content control that contains the range. Throws an `ItemNotFound` error if there isn't a parent content control.

`readonly parentContentControl: Word.ContentControl;`
#### Property Value

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/10-content-controls/insert-and-change-checkbox-content-control.yaml

// Toggles the isChecked property of the first checkbox content control found in the selection.
await Word.run(async (context) => {
  const selectedRange: Word.Range = context.document.getSelection();
  let selectedContentControl = selectedRange
    .getContentControls({
      types: [Word.ContentControlType.checkBox]
    })
    .getFirstOrNullObject();
  selectedContentControl.load("id,checkboxContentControl/isChecked");

  await context.sync();

  if (selectedContentControl.isNullObject) {
    const parentContentControl: Word.ContentControl = selectedRange.parentContentControl;
    parentContentControl.load("id,type,checkboxContentControl/isChecked");
    await context.sync();

    if (parentContentControl.isNullObject || parentContentControl.type !== Word.ContentControlType.checkBox) {
      console.warn("No checkbox content control is currently selected.");
      return;
    } else {
      selectedContentControl = parentContentControl;
    }
  }

  const isCheckedBefore = selectedContentControl.checkboxContentControl.isChecked;
  console.log("isChecked state before:", `id: ${selectedContentControl.id} ... isChecked: ${isCheckedBefore}`);
  selectedContentControl.checkboxContentControl.isChecked = !isCheckedBefore;
  selectedContentControl.load("id,checkboxContentControl/isChecked");
  await context.sync();

  console.log(
    "isChecked state after:",
    `id: ${selectedContentControl.id} ... isChecked: ${selectedContentControl.checkboxContentControl.isChecked}`
  );
});
```

Gets the currently supported content control that contains the range. If there isn't a parent content control, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`readonly parentContentControlOrNullObject: Word.ContentControl;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table that contains the range. Throws an `ItemNotFound` error if it isn't contained in a table.

`readonly parentTable: Word.Table;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table cell that contains the range. Throws an `ItemNotFound` error if it isn't contained in a table cell.

`readonly parentTableCell: Word.TableCell;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table cell that contains the range. If it isn't contained in a table cell, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`readonly parentTableCellOrNullObject: Word.TableCell;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table that contains the range. If it isn't contained in a table, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`readonly parentTableOrNullObject: Word.Table;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of revisions that represents the tracked changes in the range.

`readonly revisions: Word.RevisionCollection;`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of sections in the range.

`readonly sections: Word.SectionCollection;`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Returns a `ShadingUniversal` object that refers to the shading formatting for the range.

`readonly shading: Word.ShadingUniversal;`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of `Shape` objects anchored in the range, including both inline and floating shapes. Currently, only the following shapes are supported: text boxes, geometric shapes, groups, pictures, and canvases.

`readonly shapes: Word.ShapeCollection;`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Important: Be aware that with time, additional types of shapes may be supported. Therefore, your add-in should request and handle specific types of shapes.

Specifies if all nonprinting characters (such as hidden text, tab marks, space marks, and paragraph marks) are displayed.

`showAll: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies if spelling has been checked throughout the range or document.

`spellingChecked: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the number of characters in the story that contains the range.

`readonly storyLength: number;`
#### Property Value

number

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the story type for the range.

`readonly storyType: Word.StoryType | "MainText" | "Footnotes" | "Endnotes" | "Comments" | "TextFrame" | "EvenPagesHeader" | "PrimaryHeader" | "EvenPagesFooter" | "PrimaryFooter" | "FirstPageHeader" | "FirstPageFooter" | "FootnoteSeparator" | "FootnoteContinuationSeparator" | "FootnoteContinuationNotice" | "EndnoteSeparator" | "EndnoteContinuationSeparator" | "EndnoteContinuationNotice";`
#### Property Value

[Word.StoryType](https://learn.microsoft.com/en-us/javascript/api/word/word.storytype) | "MainText" | "Footnotes" | "Endnotes" | "Comments" | "TextFrame" | "EvenPagesHeader" | "PrimaryHeader" | "EvenPagesFooter" | "PrimaryFooter" | "FirstPageHeader" | "FirstPageFooter" | "FootnoteSeparator" | "FootnoteContinuationSeparator" | "FootnoteContinuationNotice" | "EndnoteSeparator" | "EndnoteContinuationSeparator" | "EndnoteContinuationNotice"

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the style name for the range. Use this property for custom styles and localized style names. To use the built-in styles that are portable between locales, see the "styleBuiltIn" property.

`style: string;`
#### Property Value

string

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the built-in style name for the range. Use this property for built-in styles that are portable between locales. To use custom styles or localized style names, see the "style" property.

`styleBuiltIn: Word.BuiltInStyleName | "Other" | "Normal" | "Heading1" | "Heading2" | "Heading3" | "Heading4" | "Heading5" | "Heading6" | "Heading7" | "Heading8" | "Heading9" | "Toc1" | "Toc2" | "Toc3" | "Toc4" | "Toc5" | "Toc6" | "Toc7" | "Toc8" | "Toc9" | "FootnoteText" | "Header" | "Footer" | "Caption" | "FootnoteReference" | "EndnoteReference" | "EndnoteText" | "Title" | "Subtitle" | "Hyperlink" | "Strong" | "Emphasis" | "NoSpacing" | "ListParagraph" | "Quote" | "IntenseQuote" | "SubtleEmphasis" | "IntenseEmphasis" | "SubtleReference" | "IntenseReference" | "BookTitle" | "Bibliography" | "TocHeading" | "TableGrid" | "PlainTable1" | "PlainTable2" | "PlainTable3" | "PlainTable4" | "PlainTable5" | "TableGridLight" | "GridTable1Light" | "GridTable1Light_Accent1" | "GridTable1Light_Accent2" | "GridTable1Light_Accent3" | "GridTable1Light_Accent4" | "GridTable1Light_Accent5" | "GridTable1Light_Accent6" | "GridTable2" | "GridTable2_Accent1" | "GridTable2_Accent2" | "GridTable2_Accent3" | "GridTable2_Accent4" | "GridTable2_Accent5" | "GridTable2_Accent6" | "GridTable3" | "GridTable3_Accent1" | "GridTable3_Accent2" | "GridTable3_Accent3" | "GridTable3_Accent4" | "GridTable3_Accent5" | "GridTable3_Accent6" | "GridTable4" | "GridTable4_Accent1" | "GridTable4_Accent2" | "GridTable4_Accent3" | "GridTable4_Accent4" | "GridTable4_Accent5" | "GridTable4_Accent6" | "GridTable5Dark" | "GridTable5Dark_Accent1" | "GridTable5Dark_Accent2" | "GridTable5Dark_Accent3" | "GridTable5Dark_Accent4" | "GridTable5Dark_Accent5" | "GridTable5Dark_Accent6" | "GridTable6Colorful" | "GridTable6Colorful_Accent1" | "GridTable6Colorful_Accent2" | "GridTable6Colorful_Accent3" | "GridTable6Colorful_Accent4" | "GridTable6Colorful_Accent5" | "GridTable6Colorful_Accent6" | "GridTable7Colorful" | "GridTable7Colorful_Accent1" | "GridTable7Colorful_Accent2" | "GridTable7Colorful_Accent3" | "GridTable7Colorful_Accent4" | "GridTable7Colorful_Accent5" | "GridTable7Colorful_Accent6" | "ListTable1Light" | "ListTable1Light_Accent1" | "ListTable1Light_Accent2" | "ListTable1Light_Accent3" | "ListTable1Light_Accent4" | "ListTable1Light_Accent5" | "ListTable1Light_Accent6" | "ListTable2" | "ListTable2_Accent1" | "ListTable2_Accent2" | "ListTable2_Accent3" | "ListTable2_Accent4" | "ListTable2_Accent5" | "ListTable2_Accent6" | "ListTable3" | "ListTable3_Accent1" | "ListTable3_Accent2" | "ListTable3_Accent3" | "ListTable3_Accent4" | "ListTable3_Accent5" | "ListTable3_Accent6" | "ListTable4" | "ListTable4_Accent1" | "ListTable4_Accent2" | "ListTable4_Accent3" | "ListTable4_Accent4" | "ListTable4_Accent5" | "ListTable4_Accent6" | "ListTable5Dark" | "ListTable5Dark_Accent1" | "ListTable5Dark_Accent2" | "ListTable5Dark_Accent3" | "ListTable5Dark_Accent4" | "ListTable5Dark_Accent5" | "ListTable5Dark_Accent6" | "ListTable6Colorful" | "ListTable6Colorful_Accent1" | "ListTable6Colorful_Accent2" | "ListTable6Colorful_Accent3" | "ListTable6Colorful_Accent4" | "ListTable6Colorful_Accent5" | "ListTable6Colorful_Accent6" | "ListTable7Colorful" | "ListTable7Colorful_Accent1" | "ListTable7Colorful_Accent2" | "ListTable7Colorful_Accent3" | "ListTable7Colorful_Accent4" | "ListTable7Colorful_Accent5" | "ListTable7Colorful_Accent6";`
#### Property Value

[Word.BuiltInStyleName](https://learn.microsoft.com/en-us/javascript/api/word/word.builtinstylename) | "Other" | "Normal" | "Heading1" | "Heading2" | "Heading3" | "Heading4" | "Heading5" | "Heading6" | "Heading7" | "Heading8" | "Heading9" | "Toc1" | "Toc2" | "Toc3" | "Toc4" | "Toc5" | "Toc6" | "Toc7" | "Toc8" | "Toc9" | "FootnoteText" | "Header" | "Footer" | "Caption" | "FootnoteReference" | "EndnoteReference" | "EndnoteText" | "Title" | "Subtitle" | "Hyperlink" | "Strong" | "Emphasis" | "NoSpacing" | "ListParagraph" | "Quote" | "IntenseQuote" | "SubtleEmphasis" | "IntenseEmphasis" | "SubtleReference" | "IntenseReference" | "BookTitle" | "Bibliography" | "TocHeading" | "TableGrid" | "PlainTable1" | "PlainTable2" | "PlainTable3" | "PlainTable4" | "PlainTable5" | "TableGridLight" | "GridTable1Light" | "GridTable1Light_Accent1" | "GridTable1Light_Accent2" | "GridTable1Light_Accent3" | "GridTable1Light_Accent4" | "GridTable1Light_Accent5" | "GridTable1Light_Accent6" | "GridTable2" | "GridTable2_Accent1" | "GridTable2_Accent2" | "GridTable2_Accent3" | "GridTable2_Accent4" | "GridTable2_Accent5" | "GridTable2_Accent6" | "GridTable3" | "GridTable3_Accent1" | "GridTable3_Accent2" | "GridTable3_Accent3" | "GridTable3_Accent4" | "GridTable3_Accent5" | "GridTable3_Accent6" | "GridTable4" | "GridTable4_Accent1" | "GridTable4_Accent2" | "GridTable4_Accent3" | "GridTable4_Accent4" | "GridTable4_Accent5" | "GridTable4_Accent6" | "GridTable5Dark" | "GridTable5Dark_Accent1" | "GridTable5Dark_Accent2" | "GridTable5Dark_Accent3" | "GridTable5Dark_Accent4" | "GridTable5Dark_Accent5" | "GridTable5Dark_Accent6" | "GridTable6Colorful" | "GridTable6Colorful_Accent1" | "GridTable6Colorful_Accent2" | "GridTable6Colorful_Accent3" | "GridTable6Colorful_Accent4" | "GridTable6Colorful_Accent5" | "GridTable6Colorful_Accent6" | "GridTable7Colorful" | "GridTable7Colorful_Accent1" | "GridTable7Colorful_Accent2" | "GridTable7Colorful_Accent3" | "GridTable7Colorful_Accent4" | "GridTable7Colorful_Accent5" | "GridTable7Colorful_Accent6" | "ListTable1Light" | "ListTable1Light_Accent1" | "ListTable1Light_Accent2" | "ListTable1Light_Accent3" | "ListTable1Light_Accent4" | "ListTable1Light_Accent5" | "ListTable1Light_Accent6" | "ListTable2" | "ListTable2_Accent1" | "ListTable2_Accent2" | "ListTable2_Accent3" | "ListTable2_Accent4" | "ListTable2_Accent5" | "ListTable2_Accent6" | "ListTable3" | "ListTable3_Accent1" | "ListTable3_Accent2" | "ListTable3_Accent3" | "ListTable3_Accent4" | "ListTable3_Accent5" | "ListTable3_Accent6" | "ListTable4" | "ListTable4_Accent1" | "ListTable4_Accent2" | "ListTable4_Accent3" | "ListTable4_Accent4" | "ListTable4_Accent5" | "ListTable4_Accent6" | "ListTable5Dark" | "ListTable5Dark_Accent1" | "ListTable5Dark_Accent2" | "ListTable5Dark_Accent3" | "ListTable5Dark_Accent4" | "ListTable5Dark_Accent5" | "ListTable5Dark_Accent6" | "ListTable6Colorful" | "ListTable6Colorful_Accent1" | "ListTable6Colorful_Accent2" | "ListTable6Colorful_Accent3" | "ListTable6Colorful_Accent4" | "ListTable6Colorful_Accent5" | "ListTable6Colorful_Accent6" | "ListTable7Colorful" | "ListTable7Colorful_Accent1" | "ListTable7Colorful_Accent2" | "ListTable7Colorful_Accent3" | "ListTable7Colorful_Accent4" | "ListTable7Colorful_Accent5" | "ListTable7Colorful_Accent6"

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/90-scenarios/doc-assembly.yaml

await Word.run(async (context) => {
    const header: Word.Range = context.document.body.insertText("This is a sample Heading 1 Title!!\n",
        "Start" /*this means at the beginning of the body */);
    header.styleBuiltIn = Word.BuiltInStyleName.heading1;

    await context.sync();
});
```

Gets a `TableColumnCollection` object that represents all the table columns in the range.

`readonly tableColumns: Word.TableColumnCollection;`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of `Table` objects in the range.

`readonly tables: Word.TableCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the text of the range.

`readonly text: string;`
#### Property Value

string

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies whether Microsoft Word sets two lines of text in one and specifies the characters that enclose the text, if any.

`twoLinesInOne: Word.TwoLinesInOneType | "None" | "NoBrackets" | "Parentheses" | "SquareBrackets" | "AngleBrackets" | "CurlyBrackets";`
#### Property Value

[Word.TwoLinesInOneType](https://learn.microsoft.com/en-us/javascript/api/word/word.twolinesinonetype) | "None" | "NoBrackets" | "Parentheses" | "SquareBrackets" | "AngleBrackets" | "CurlyBrackets"

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Specifies the type of underline applied to the range.

`readonly underline: Word.UnderlineType | "Mixed" | "None" | "Hidden" | "DotLine" | "Single" | "Word" | "Double" | "Thick" | "Dotted" | "DottedHeavy" | "DashLine" | "DashLineHeavy" | "DashLineLong" | "DashLineLongHeavy" | "DotDashLine" | "DotDashLineHeavy" | "TwoDotDashLine" | "TwoDotDashLineHeavy" | "Wave" | "WaveHeavy" | "WaveDouble";`
#### Property Value

[Word.UnderlineType](https://learn.microsoft.com/en-us/javascript/api/word/word.underlinetype) | "Mixed" | "None" | "Hidden" | "DotLine" | "Single" | "Word" | "Double" | "Thick" | "Dotted" | "DottedHeavy" | "DashLine" | "DashLineHeavy" | "DashLineLong" | "DashLineLongHeavy" | "DotDashLine" | "DotDashLineHeavy" | "TwoDotDashLine" | "TwoDotDashLineHeavy" | "Wave" | "WaveHeavy" | "WaveDouble"

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Clears the contents of the `Range` object. The user can perform the undo operation on the cleared content.

`clear(): void;`
#### Returns

void

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Queue a command to get the current selection and then
    // create a proxy range object with the results.
    const range = context.document.getSelection();

    // Queue a command to clear the contents of the proxy range object.
    range.clear();

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('Cleared the selection (range object)');
});
```

Compares this range's location with another range's location.

`compareLocationWith(range: Word.Range): OfficeExtension.ClientResult<Word.LocationRelation>;`
#### Parameters

range[Word.Range](https://learn.microsoft.com/en-us/javascript/api/word/word.range)
The range to compare with this range.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/35-ranges/compare-location.yaml

// Compares the location of one paragraph in relation to another paragraph.
await Word.run(async (context) => {
  const paragraphs: Word.ParagraphCollection = context.document.body.paragraphs;
  paragraphs.load("items");

  await context.sync();

  const firstParagraphAsRange: Word.Range = paragraphs.items[0].getRange();
  const secondParagraphAsRange: Word.Range = paragraphs.items[1].getRange();

  const comparedLocation = firstParagraphAsRange.compareLocationWith(secondParagraphAsRange);

  await context.sync();

  const locationValue: Word.LocationRelation = comparedLocation.value;
  console.log(`Location of the first paragraph in relation to the second paragraph: ${locationValue}`);
});
```

Deletes the range and its content from the document.

`delete(): void;`
#### Returns

void

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Queue a command to get the current selection and then
    // create a proxy range object with the results.
    const range = context.document.getSelection();

    // Queue a command to delete the range object.
    range.delete();

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('Deleted the selection (range object)');
});
```

Analyzes the range text to determine the language that it's written in.

`detectLanguage(): OfficeExtension.ClientResult<boolean>;`
#### Returns

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Returns a new range that extends from this range in either direction to cover another range. This range isn't changed. Throws an `ItemNotFound` error if the two ranges don't have a union.

`expandTo(range: Word.Range): Word.Range;`
#### Parameters

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/get-paragraph-on-insertion-point.yaml

await Word.run(async (context) => {
  // Get the complete sentence (as range) associated with the insertion point.
  const sentences: Word.RangeCollection = context.document
    .getSelection()
    .getTextRanges(["."] /* Using the "." as delimiter */, false /*means without trimming spaces*/);
  sentences.load("$none");
  await context.sync();

  // Expand the range to the end of the paragraph to get all the complete sentences.
  const sentencesToTheEndOfParagraph: Word.RangeCollection = sentences.items[0]
    .getRange()
    .expandTo(
      context.document
        .getSelection()
        .paragraphs.getFirst()
        .getRange(Word.RangeLocation.end)
    )
    .getTextRanges(["."], false /* Don't trim spaces*/);
  sentencesToTheEndOfParagraph.load("text");
  await context.sync();

  for (let i = 0; i < sentencesToTheEndOfParagraph.items.length; i++) {
    console.log(sentencesToTheEndOfParagraph.items[i].text);
  }
});
```

Returns a new range that extends from this range in either direction to cover another range. This range isn't changed. If the two ranges don't have a union, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`expandToOrNullObject(range: Word.Range): Word.Range;`
#### Parameters

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the names all bookmarks in or overlapping the range. A bookmark is hidden if its name starts with the underscore character.

`getBookmarks(includeHidden?: boolean, includeAdjacent?: boolean): OfficeExtension.ClientResult<string[]>;`
#### Parameters

includeHidden
boolean

Optional. Indicates whether to include hidden bookmarks. Default is `false` which indicates that the hidden bookmarks are excluded.

includeAdjacent
boolean

Optional. Indicates whether to include bookmarks that are adjacent to the range. Default is `false` which indicates that the adjacent bookmarks are excluded.

#### Returns

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets comments associated with the range.

`getComments(): Word.CommentCollection;`
#### Returns

A `CommentCollection` object that contains all the comments associated with the range.

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-comments.yaml

// Gets the comments in the selected content.
await Word.run(async (context) => {
  const comments: Word.CommentCollection = context.document.getSelection().getComments();

  // Load objects to log in the console.
  comments.load();
  await context.sync();

  console.log("Comments:", comments);
});
```

Gets the currently supported content controls in the range.

`getContentControls(options?: Word.ContentControlOptions): Word.ContentControlCollection;`
#### Parameters

#### Returns

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

**Important**: If specific types are provided in the options parameter, only content controls of supported types are returned. Be aware that an exception will be thrown on using methods of a generic [Word.ContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol) that aren't relevant for the specific type. With time, additional types of content controls may be supported. Therefore, your add-in should request and handle specific types of content controls.

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/10-content-controls/insert-and-change-checkbox-content-control.yaml

// Deletes the first checkbox content control found in the selection.
await Word.run(async (context) => {
  const selectedRange: Word.Range = context.document.getSelection();
  let selectedContentControl = selectedRange
    .getContentControls({
      types: [Word.ContentControlType.checkBox]
    })
    .getFirstOrNullObject();
  selectedContentControl.load("id");

  await context.sync();

  if (selectedContentControl.isNullObject) {
    const parentContentControl: Word.ContentControl = selectedRange.parentContentControl;
    parentContentControl.load("id,type");
    await context.sync();

    if (parentContentControl.isNullObject || parentContentControl.type !== Word.ContentControlType.checkBox) {
      console.warn("No checkbox content control is currently selected.");
      return;
    } else {
      selectedContentControl = parentContentControl;
    }
  }

  console.log(`About to delete checkbox content control with id: ${selectedContentControl.id}`);
  selectedContentControl.delete(false);
  await context.sync();

  console.log("Deleted checkbox content control.");
});
```

Gets an HTML representation of the `Range` object. When rendered in a web page or HTML viewer, the formatting will be a close, but not exact, match for of the formatting of the document. This method doesn't return the exact same HTML for the same document on different platforms (Windows, Mac, Word on the web, etc.). If you need exact fidelity, or consistency across platforms, use `Range.getOoxml()` and convert the returned XML to HTML.

`getHtml(): OfficeExtension.ClientResult<string>;`
#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Queue a command to get the current selection and then
    // create a proxy range object with the results.
    const range = context.document.getSelection();

    // Queue a command to get the HTML of the current selection.
    const html = range.getHtml();

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('The HTML read from the document was: ' + html.value);
});
```

Gets hyperlink child ranges within the range.

`getHyperlinkRanges(): Word.RangeCollection;`
#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
await Word.run(async (context) => {
    // Get the entire document body.
    const bodyRange = context.document.body.getRange(Word.RangeLocation.whole);

    // Get all the ranges that only consist of hyperlinks.
    const hyperLinks = bodyRange.getHyperlinkRanges();
    hyperLinks.load("hyperlink");
    await context.sync();

    // Log each hyperlink.
    hyperLinks.items.forEach((linkRange) => {
        console.log(linkRange.hyperlink);
    });
});
```

Gets the next text range by using punctuation marks and other ending marks. Throws an `ItemNotFound` error if this text range is the last one.

`getNextTextRange(endingMarks: string[], trimSpacing?: boolean): Word.Range;`
#### Parameters

endingMarks
string[]

The punctuation marks and other ending marks as an array of strings.

trimSpacing
boolean

Optional. Indicates whether to trim spacing characters (spaces, tabs, column breaks, and paragraph end marks) from the start and end of the returned range. Default is `false` which indicates that spacing characters at the start and end of the range are included.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the next text range by using punctuation marks and other ending marks. If this text range is the last one, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`getNextTextRangeOrNullObject(endingMarks: string[], trimSpacing?: boolean): Word.Range;`
#### Parameters

endingMarks
string[]

The punctuation marks and other ending marks as an array of strings.

trimSpacing
boolean

Optional. Indicates whether to trim spacing characters (spaces, tabs, column breaks, and paragraph end marks) from the start and end of the returned range. Default is `false` which indicates that spacing characters at the start and end of the range are included.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the OOXML representation of the `Range` object.

`getOoxml(): OfficeExtension.ClientResult<string>;`
#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Queue a command to get the current selection and then
    // create a proxy range object with the results.
    const range = context.document.getSelection();

    // Queue a command to get the OOXML of the current selection.
    const ooxml = range.getOoxml();

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('The OOXML read from the document was:  ' + ooxml.value);
});
```

Clones the `Range` object, or gets the starting or ending point of the range as a new range.

`getRange(rangeLocation?: Word.RangeLocation.whole | Word.RangeLocation.start | Word.RangeLocation.end | Word.RangeLocation.after | Word.RangeLocation.content | "Whole" | "Start" | "End" | "After" | "Content"): Word.Range;`
#### Parameters

rangeLocation
[whole](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-whole-member) | [start](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-end-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-after-member) | [content](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-content-member) | "Whole" | "Start" | "End" | "After" | "Content"

Optional. The range location must be `whole`, `start`, `end`, `after`, or `content`.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/10-content-controls/insert-and-change-dropdown-list-content-control.yaml

// Places a dropdown list content control at the end of the selection.
await Word.run(async (context) => {
  let selection = context.document.getSelection();
  selection.getRange(Word.RangeLocation.end).insertContentControl(Word.ContentControlType.dropDownList);
  await context.sync();

  console.log("Dropdown list content control inserted at the end of the selection.");
});
```

Gets reviewed text based on ChangeTrackingVersion selection.

`getReviewedText(changeTrackingVersion?: Word.ChangeTrackingVersion): OfficeExtension.ClientResult<string>;`
#### Parameters

#### Returns

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-change-tracking.yaml

// Gets the reviewed text.
await Word.run(async (context) => {
  const range: Word.Range = context.document.getSelection();
  const before = range.getReviewedText(Word.ChangeTrackingVersion.original);
  const after = range.getReviewedText(Word.ChangeTrackingVersion.current);

  await context.sync();

  console.log("Reviewed text (before):", before.value, "Reviewed text (after):", after.value);
});
```

Gets reviewed text based on ChangeTrackingVersion selection.

`getReviewedText(changeTrackingVersion?: "Original" | "Current"): OfficeExtension.ClientResult<string>;`
#### Parameters

changeTrackingVersion
"Original" | "Current"

Optional. The value must be `original` or `current`. The default is `current`.

#### Returns

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the text child ranges in the range by using punctuation marks and other ending marks.

`getTextRanges(endingMarks: string[], trimSpacing?: boolean): Word.RangeCollection;`
#### Parameters

endingMarks
string[]

The punctuation marks and other ending marks as an array of strings.

trimSpacing
boolean

Optional. Indicates whether to trim spacing characters (spaces, tabs, column breaks, and paragraph end marks) from the start and end of the ranges returned in the range collection. Default is `false` which indicates that spacing characters at the start and end of the ranges are included in the range collection.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/get-paragraph-on-insertion-point.yaml

await Word.run(async (context) => {
  // Get the complete sentence (as range) associated with the insertion point.
  const sentences: Word.RangeCollection = context.document
    .getSelection()
    .getTextRanges(["."] /* Using the "." as delimiter */, false /*means without trimming spaces*/);
  sentences.load("$none");
  await context.sync();

  // Expand the range to the end of the paragraph to get all the complete sentences.
  const sentencesToTheEndOfParagraph: Word.RangeCollection = sentences.items[0]
    .getRange()
    .expandTo(
      context.document
        .getSelection()
        .paragraphs.getFirst()
        .getRange(Word.RangeLocation.end)
    )
    .getTextRanges(["."], false /* Don't trim spaces*/);
  sentencesToTheEndOfParagraph.load("text");
  await context.sync();

  for (let i = 0; i < sentencesToTheEndOfParagraph.items.length; i++) {
    console.log(sentencesToTheEndOfParagraph.items[i].text);
  }
});
```

Gets the collection of the `TrackedChange` objects in the range.

`getTrackedChanges(): Word.TrackedChangeCollection;`
#### Returns

#### Remarks

[API set: WordApi 1.6](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Highlights the range temporarily without changing document content. To highlight the text permanently, set the range's `font.highlightColor`.

`highlight(): void;`
#### Returns

void

#### Remarks

[API set: WordApi 1.8](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts a bookmark on the range. If a bookmark of the same name exists somewhere, it is deleted first.

`insertBookmark(name: string): void;`
#### Parameters

name
string

The case-insensitive bookmark name. Only alphanumeric and underscore characters are supported. It must begin with a letter but if you want to tag the bookmark as hidden, then start the name with an underscore character. Names can't be longer than 40 characters.

#### Returns

void

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Note: The conditions of inserting a bookmark are similar to doing so in the Word UI. To learn more about managing bookmarks in the Word UI, see [Add or delete bookmarks in a Word document or Outlook message](https://support.microsoft.com/office/f68d781f-0150-4583-a90e-a4009d99c2a0).

Inserts a break at the specified location in the main document.

`insertBreak(breakType: Word.BreakType | "Page" | "Next" | "SectionNext" | "SectionContinuous" | "SectionEven" | "SectionOdd" | "Line", insertLocation: Word.InsertLocation.before | Word.InsertLocation.after | "Before" | "After"): void;`
#### Parameters

breakType
[Word.BreakType](https://learn.microsoft.com/en-us/javascript/api/word/word.breaktype) | "Page" | "Next" | "SectionNext" | "SectionContinuous" | "SectionEven" | "SectionOdd" | "Line"

The break type to add.

insertLocation
[before](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-before-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-after-member) | "Before" | "After"

The value must be `before` or `after`.

#### Returns

void

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Queue a command to get the current selection and then
    // create a proxy range object with the results.
    const range = context.document.getSelection();

    // Queue a command to insert a page break after the selected text.
    range.insertBreak(Word.BreakType.page, Word.InsertLocation.after);

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('Inserted a page break after the selected text.');
});
```

Inserts a floating canvas in front of text with its anchor at the beginning of the range.

`insertCanvas(insertShapeOptions?: Word.InsertShapeOptions): Word.Shape;`
#### Parameters

insertShapeOptions[Word.InsertShapeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.insertshapeoptions)
Optional. The location and size of the canvas. The default location and size is (0, 0, 300, 200).

#### Returns

#### Remarks

[API set: WordApiDesktop 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Insert a comment on the range.

`insertComment(commentText: string): Word.Comment;`
#### Parameters

commentText
string

The comment text to be inserted.

#### Returns

The `Comment` object that was inserted.

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-comments.yaml

// Sets a comment on the selected content.
await Word.run(async (context) => {
  const text = (document.getElementById("comment-text") as HTMLInputElement).value;
  const comment: Word.Comment = context.document.getSelection().insertComment(text);

  // Load object to log in the console.
  comment.load();
  await context.sync();

  console.log("Comment inserted:", comment);
});
```

Wraps the `Range` object with a content control.

`insertContentControl(contentControlType?: Word.ContentControlType.richText | Word.ContentControlType.plainText | Word.ContentControlType.checkBox | Word.ContentControlType.dropDownList | Word.ContentControlType.comboBox | Word.ContentControlType.buildingBlockGallery | Word.ContentControlType.datePicker | Word.ContentControlType.repeatingSection | Word.ContentControlType.picture | Word.ContentControlType.group | "RichText" | "PlainText" | "CheckBox" | "DropDownList" | "ComboBox" | "BuildingBlockGallery" | "DatePicker" | "RepeatingSection" | "Picture" | "Group"): Word.ContentControl;`
#### Parameters

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Note: The `contentControlType` parameter was introduced in WordApi 1.5. `plainText` support was added in WordApi 1.5. `checkBox` support was added in WordApi 1.7. `dropDownList` and `comboBox` support was added in WordApi 1.9. Support for `buildingBlockGallery`, `datePicker`, `group`, `picture`, and `repeatingSection` was added in WordApiDesktop 1.3.

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/90-scenarios/doc-assembly.yaml

// Simulates creation of a template. First searches the document for instances of the string "Contractor",
// then changes the format  of each search result,
// then wraps each search result within a content control,
// finally sets a tag and title property on each content control.
await Word.run(async (context) => {
    const results: Word.RangeCollection = context.document.body.search("Contractor");
    results.load("font/bold");

    // Check to make sure these content controls haven't been added yet.
    const customerContentControls: Word.ContentControlCollection = context.document.contentControls.getByTag("customer");
    customerContentControls.load("text");
    await context.sync();

  if (customerContentControls.items.length === 0) {
    for (let i = 0; i < results.items.length; i++) {
        results.items[i].font.bold = true;
        let cc: Word.ContentControl = results.items[i].insertContentControl();
        cc.tag = "customer";  // This value is used in the next step of this sample.
        cc.title = "Customer Name " + i;
    }
  }
    await context.sync();
});
```

Inserts an endnote. The endnote reference is placed after the range.

`insertEndnote(insertText?: string): Word.NoteItem;`
#### Parameters

insertText
string

Optional. Text to be inserted into the endnote body. The default is "".

#### Returns

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts a field at the specified location.

`insertField(insertLocation: Word.InsertLocation | "Replace" | "Start" | "End" | "Before" | "After", fieldType?: Word.FieldType, text?: string, removeFormatting?: boolean): Word.Field;`
#### Parameters

insertLocation
[Word.InsertLocation](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation) | "Replace" | "Start" | "End" | "Before" | "After"

The location relative to the range where the field will be inserted. The value must be `replace`, `start`, `end`, `before`, or `after`.

fieldType[Word.FieldType](https://learn.microsoft.com/en-us/javascript/api/word/word.fieldtype)
Optional. Can be any `FieldType` value. The default value is `empty`.

text
string

Optional. Additional properties or options if needed for specified field type.

removeFormatting
boolean

Optional. `true` to remove the formatting that's applied to the field during updates, `false` otherwise. The default value is `false`.

#### Returns

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Important: In Word on Windows and on Mac, the API supports inserting and managing all types listed in [Word.FieldType](https://learn.microsoft.com/en-us/javascript/api/word/word.fieldtype) except `Word.FieldType.others`. In Word on the web, fields are mainly read-only. To learn more, see [Use fields in your Word add-in](https://learn.microsoft.com/en-us/office/dev/add-ins/word/fields-guidance).

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-fields.yaml

// Inserts a Date field before selection.
await Word.run(async (context) => {
  const range: Word.Range = context.document.getSelection().getRange();

  const field: Word.Field = range.insertField(Word.InsertLocation.before, Word.FieldType.date, '\\@ "M/d/yyyy h:mm am/pm"', true);

  field.load("result,code");
  await context.sync();

  if (field.isNullObject) {
    console.log("There are no fields in this document.");
  } else {
    console.log("Code of the field: " + field.code, "Result of the field: " + JSON.stringify(field.result));
  }
});
```

Inserts a field at the specified location.

`insertField(insertLocation: Word.InsertLocation | "Replace" | "Start" | "End" | "Before" | "After", fieldType?: "Addin" | "AddressBlock" | "Advance" | "Ask" | "Author" | "AutoText" | "AutoTextList" | "BarCode" | "Bibliography" | "BidiOutline" | "Citation" | "Comments" | "Compare" | "CreateDate" | "Data" | "Database" | "Date" | "DisplayBarcode" | "DocProperty" | "DocVariable" | "EditTime" | "Embedded" | "EQ" | "Expression" | "FileName" | "FileSize" | "FillIn" | "FormCheckbox" | "FormDropdown" | "FormText" | "GotoButton" | "GreetingLine" | "Hyperlink" | "If" | "Import" | "Include" | "IncludePicture" | "IncludeText" | "Index" | "Info" | "Keywords" | "LastSavedBy" | "Link" | "ListNum" | "MacroButton" | "MergeBarcode" | "MergeField" | "MergeRec" | "MergeSeq" | "Next" | "NextIf" | "NoteRef" | "NumChars" | "NumPages" | "NumWords" | "OCX" | "Page" | "PageRef" | "Print" | "PrintDate" | "Private" | "Quote" | "RD" | "Ref" | "RevNum" | "SaveDate" | "Section" | "SectionPages" | "Seq" | "Set" | "Shape" | "SkipIf" | "StyleRef" | "Subject" | "Subscriber" | "Symbol" | "TA" | "TC" | "Template" | "Time" | "Title" | "TOA" | "TOC" | "UserAddress" | "UserInitials" | "UserName" | "XE" | "Empty" | "Others" | "Undefined", text?: string, removeFormatting?: boolean): Word.Field;`
#### Parameters

insertLocation
[Word.InsertLocation](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation) | "Replace" | "Start" | "End" | "Before" | "After"

The location relative to the range where the field will be inserted. The value must be `replace`, `start`, `end`, `before`, or `after`.

fieldType
"Addin" | "AddressBlock" | "Advance" | "Ask" | "Author" | "AutoText" | "AutoTextList" | "BarCode" | "Bibliography" | "BidiOutline" | "Citation" | "Comments" | "Compare" | "CreateDate" | "Data" | "Database" | "Date" | "DisplayBarcode" | "DocProperty" | "DocVariable" | "EditTime" | "Embedded" | "EQ" | "Expression" | "FileName" | "FileSize" | "FillIn" | "FormCheckbox" | "FormDropdown" | "FormText" | "GotoButton" | "GreetingLine" | "Hyperlink" | "If" | "Import" | "Include" | "IncludePicture" | "IncludeText" | "Index" | "Info" | "Keywords" | "LastSavedBy" | "Link" | "ListNum" | "MacroButton" | "MergeBarcode" | "MergeField" | "MergeRec" | "MergeSeq" | "Next" | "NextIf" | "NoteRef" | "NumChars" | "NumPages" | "NumWords" | "OCX" | "Page" | "PageRef" | "Print" | "PrintDate" | "Private" | "Quote" | "RD" | "Ref" | "RevNum" | "SaveDate" | "Section" | "SectionPages" | "Seq" | "Set" | "Shape" | "SkipIf" | "StyleRef" | "Subject" | "Subscriber" | "Symbol" | "TA" | "TC" | "Template" | "Time" | "Title" | "TOA" | "TOC" | "UserAddress" | "UserInitials" | "UserName" | "XE" | "Empty" | "Others" | "Undefined"

Optional. Can be any `FieldType` value. The default value is `empty`.

text
string

Optional. Additional properties or options if needed for specified field type.

removeFormatting
boolean

Optional. `true` to remove the formatting that's applied to the field during updates, `false` otherwise. The default value is `false`.

#### Returns

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Important: In Word on Windows and on Mac, the API supports inserting and managing all types listed in [Word.FieldType](https://learn.microsoft.com/en-us/javascript/api/word/word.fieldtype) except `Word.FieldType.others`. In Word on the web, fields are mainly read-only. To learn more, see [Use fields in your Word add-in](https://learn.microsoft.com/en-us/office/dev/add-ins/word/fields-guidance).

Inserts a document at the specified location.

`insertFileFromBase64(base64File: string, insertLocation: Word.InsertLocation | "Replace" | "Start" | "End" | "Before" | "After"): Word.Range;`
#### Parameters

base64File
string

The Base64-encoded content of a .docx file.

insertLocation
[Word.InsertLocation](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation) | "Replace" | "Start" | "End" | "Before" | "After"

The value must be `replace`, `start`, `end`, `before`, or `after`.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Insertion isn't supported if the document being inserted contains an ActiveX control (likely in a form field). Consider replacing such a form field with a content control or other option appropriate for your scenario.

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Queue a command to get the current selection and then
    // create a proxy range object with the results.
    const range = context.document.getSelection();

    // Queue a command to insert base64 encoded .docx at the beginning of the range.
    // You'll need to implement getBase64() to make this work.
    range.insertFileFromBase64(getBase64(), Word.InsertLocation.start);

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('Added base64 encoded text to the beginning of the range.');
});
```

Inserts a footnote. The footnote reference is placed after the range.

`insertFootnote(insertText?: string): Word.NoteItem;`
#### Parameters

insertText
string

Optional. Text to be inserted into the footnote body. The default is "".

#### Returns

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-footnotes.yaml

// Sets a footnote on the selected content.
await Word.run(async (context) => {
  const text = (document.getElementById("input-footnote") as HTMLInputElement).value;
  const footnote: Word.NoteItem = context.document.getSelection().insertFootnote(text);
  await context.sync();

  console.log("Inserted footnote.");
});
```

Inserts a geometric shape in front of text with its anchor at the beginning of the range.

`insertGeometricShape(geometricShapeType: Word.GeometricShapeType, insertShapeOptions?: Word.InsertShapeOptions): Word.Shape;`
#### Parameters

insertShapeOptions[Word.InsertShapeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.insertshapeoptions)
Optional. The location and size of the geometric shape. The default location and size is (0, 0, 100, 100).

#### Returns

#### Remarks

[API set: WordApiDesktop 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/45-shapes/manage-geometric-shapes.yaml

await Word.run(async (context) => {
  // Inserts a moon geometric shape at the beginning of the selection.
  const selection: Word.Range = context.document.getSelection();
  const shapeOptions: Word.InsertShapeOptions = {
    height: 120,
    width: 120,
    left: 120,
  };
  selection.insertGeometricShape(Word.GeometricShapeType.moon, shapeOptions);
  await context.sync();

  console.log("Inserted a moon.");
});
```

Inserts a geometric shape in front of text with its anchor at the beginning of the range.

`insertGeometricShape(geometricShapeType: "LineInverse" | "Triangle" | "RightTriangle" | "Rectangle" | "Diamond" | "Parallelogram" | "Trapezoid" | "NonIsoscelesTrapezoid" | "Pentagon" | "Hexagon" | "Heptagon" | "Octagon" | "Decagon" | "Dodecagon" | "Star4" | "Star5" | "Star6" | "Star7" | "Star8" | "Star10" | "Star12" | "Star16" | "Star24" | "Star32" | "RoundRectangle" | "Round1Rectangle" | "Round2SameRectangle" | "Round2DiagonalRectangle" | "SnipRoundRectangle" | "Snip1Rectangle" | "Snip2SameRectangle" | "Snip2DiagonalRectangle" | "Plaque" | "Ellipse" | "Teardrop" | "HomePlate" | "Chevron" | "PieWedge" | "Pie" | "BlockArc" | "Donut" | "NoSmoking" | "RightArrow" | "LeftArrow" | "UpArrow" | "DownArrow" | "StripedRightArrow" | "NotchedRightArrow" | "BentUpArrow" | "LeftRightArrow" | "UpDownArrow" | "LeftUpArrow" | "LeftRightUpArrow" | "QuadArrow" | "LeftArrowCallout" | "RightArrowCallout" | "UpArrowCallout" | "DownArrowCallout" | "LeftRightArrowCallout" | "UpDownArrowCallout" | "QuadArrowCallout" | "BentArrow" | "UturnArrow" | "CircularArrow" | "LeftCircularArrow" | "LeftRightCircularArrow" | "CurvedRightArrow" | "CurvedLeftArrow" | "CurvedUpArrow" | "CurvedDownArrow" | "SwooshArrow" | "Cube" | "Can" | "LightningBolt" | "Heart" | "Sun" | "Moon" | "SmileyFace" | "IrregularSeal1" | "IrregularSeal2" | "FoldedCorner" | "Bevel" | "Frame" | "HalfFrame" | "Corner" | "DiagonalStripe" | "Chord" | "Arc" | "LeftBracket" | "RightBracket" | "LeftBrace" | "RightBrace" | "BracketPair" | "BracePair" | "Callout1" | "Callout2" | "Callout3" | "AccentCallout1" | "AccentCallout2" | "AccentCallout3" | "BorderCallout1" | "BorderCallout2" | "BorderCallout3" | "AccentBorderCallout1" | "AccentBorderCallout2" | "AccentBorderCallout3" | "WedgeRectCallout" | "WedgeRRectCallout" | "WedgeEllipseCallout" | "CloudCallout" | "Cloud" | "Ribbon" | "Ribbon2" | "EllipseRibbon" | "EllipseRibbon2" | "LeftRightRibbon" | "VerticalScroll" | "HorizontalScroll" | "Wave" | "DoubleWave" | "Plus" | "FlowChartProcess" | "FlowChartDecision" | "FlowChartInputOutput" | "FlowChartPredefinedProcess" | "FlowChartInternalStorage" | "FlowChartDocument" | "FlowChartMultidocument" | "FlowChartTerminator" | "FlowChartPreparation" | "FlowChartManualInput" | "FlowChartManualOperation" | "FlowChartConnector" | "FlowChartPunchedCard" | "FlowChartPunchedTape" | "FlowChartSummingJunction" | "FlowChartOr" | "FlowChartCollate" | "FlowChartSort" | "FlowChartExtract" | "FlowChartMerge" | "FlowChartOfflineStorage" | "FlowChartOnlineStorage" | "FlowChartMagneticTape" | "FlowChartMagneticDisk" | "FlowChartMagneticDrum" | "FlowChartDisplay" | "FlowChartDelay" | "FlowChartAlternateProcess" | "FlowChartOffpageConnector" | "ActionButtonBlank" | "ActionButtonHome" | "ActionButtonHelp" | "ActionButtonInformation" | "ActionButtonForwardNext" | "ActionButtonBackPrevious" | "ActionButtonEnd" | "ActionButtonBeginning" | "ActionButtonReturn" | "ActionButtonDocument" | "ActionButtonSound" | "ActionButtonMovie" | "Gear6" | "Gear9" | "Funnel" | "MathPlus" | "MathMinus" | "MathMultiply" | "MathDivide" | "MathEqual" | "MathNotEqual" | "CornerTabs" | "SquareTabs" | "PlaqueTabs" | "ChartX" | "ChartStar" | "ChartPlus", insertShapeOptions?: Word.InsertShapeOptions): Word.Shape;`
#### Parameters

geometricShapeType
"LineInverse" | "Triangle" | "RightTriangle" | "Rectangle" | "Diamond" | "Parallelogram" | "Trapezoid" | "NonIsoscelesTrapezoid" | "Pentagon" | "Hexagon" | "Heptagon" | "Octagon" | "Decagon" | "Dodecagon" | "Star4" | "Star5" | "Star6" | "Star7" | "Star8" | "Star10" | "Star12" | "Star16" | "Star24" | "Star32" | "RoundRectangle" | "Round1Rectangle" | "Round2SameRectangle" | "Round2DiagonalRectangle" | "SnipRoundRectangle" | "Snip1Rectangle" | "Snip2SameRectangle" | "Snip2DiagonalRectangle" | "Plaque" | "Ellipse" | "Teardrop" | "HomePlate" | "Chevron" | "PieWedge" | "Pie" | "BlockArc" | "Donut" | "NoSmoking" | "RightArrow" | "LeftArrow" | "UpArrow" | "DownArrow" | "StripedRightArrow" | "NotchedRightArrow" | "BentUpArrow" | "LeftRightArrow" | "UpDownArrow" | "LeftUpArrow" | "LeftRightUpArrow" | "QuadArrow" | "LeftArrowCallout" | "RightArrowCallout" | "UpArrowCallout" | "DownArrowCallout" | "LeftRightArrowCallout" | "UpDownArrowCallout" | "QuadArrowCallout" | "BentArrow" | "UturnArrow" | "CircularArrow" | "LeftCircularArrow" | "LeftRightCircularArrow" | "CurvedRightArrow" | "CurvedLeftArrow" | "CurvedUpArrow" | "CurvedDownArrow" | "SwooshArrow" | "Cube" | "Can" | "LightningBolt" | "Heart" | "Sun" | "Moon" | "SmileyFace" | "IrregularSeal1" | "IrregularSeal2" | "FoldedCorner" | "Bevel" | "Frame" | "HalfFrame" | "Corner" | "DiagonalStripe" | "Chord" | "Arc" | "LeftBracket" | "RightBracket" | "LeftBrace" | "RightBrace" | "BracketPair" | "BracePair" | "Callout1" | "Callout2" | "Callout3" | "AccentCallout1" | "AccentCallout2" | "AccentCallout3" | "BorderCallout1" | "BorderCallout2" | "BorderCallout3" | "AccentBorderCallout1" | "AccentBorderCallout2" | "AccentBorderCallout3" | "WedgeRectCallout" | "WedgeRRectCallout" | "WedgeEllipseCallout" | "CloudCallout" | "Cloud" | "Ribbon" | "Ribbon2" | "EllipseRibbon" | "EllipseRibbon2" | "LeftRightRibbon" | "VerticalScroll" | "HorizontalScroll" | "Wave" | "DoubleWave" | "Plus" | "FlowChartProcess" | "FlowChartDecision" | "FlowChartInputOutput" | "FlowChartPredefinedProcess" | "FlowChartInternalStorage" | "FlowChartDocument" | "FlowChartMultidocument" | "FlowChartTerminator" | "FlowChartPreparation" | "FlowChartManualInput" | "FlowChartManualOperation" | "FlowChartConnector" | "FlowChartPunchedCard" | "FlowChartPunchedTape" | "FlowChartSummingJunction" | "FlowChartOr" | "FlowChartCollate" | "FlowChartSort" | "FlowChartExtract" | "FlowChartMerge" | "FlowChartOfflineStorage" | "FlowChartOnlineStorage" | "FlowChartMagneticTape" | "FlowChartMagneticDisk" | "FlowChartMagneticDrum" | "FlowChartDisplay" | "FlowChartDelay" | "FlowChartAlternateProcess" | "FlowChartOffpageConnector" | "ActionButtonBlank" | "ActionButtonHome" | "ActionButtonHelp" | "ActionButtonInformation" | "ActionButtonForwardNext" | "ActionButtonBackPrevious" | "ActionButtonEnd" | "ActionButtonBeginning" | "ActionButtonReturn" | "ActionButtonDocument" | "ActionButtonSound" | "ActionButtonMovie" | "Gear6" | "Gear9" | "Funnel" | "MathPlus" | "MathMinus" | "MathMultiply" | "MathDivide" | "MathEqual" | "MathNotEqual" | "CornerTabs" | "SquareTabs" | "PlaqueTabs" | "ChartX" | "ChartStar" | "ChartPlus"

The geometric type of the shape to insert.

insertShapeOptions[Word.InsertShapeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.insertshapeoptions)
Optional. The location and size of the geometric shape. The default location and size is (0, 0, 100, 100).

#### Returns

#### Remarks

[API set: WordApiDesktop 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts HTML at the specified location.

`insertHtml(html: string, insertLocation: Word.InsertLocation | "Replace" | "Start" | "End" | "Before" | "After"): Word.Range;`
#### Parameters

html
string

The HTML to be inserted.

insertLocation
[Word.InsertLocation](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation) | "Replace" | "Start" | "End" | "Before" | "After"

The value must be `replace`, `start`, `end`, `before`, or `after`.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Queue a command to get the current selection and then
    // create a proxy range object with the results.
    const range = context.document.getSelection();

    // Queue a command to insert HTML in to the beginning of the range.
    range.insertHtml('<strong>This is text inserted with range.insertHtml()</strong>', Word.InsertLocation.start);

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('HTML added to the beginning of the range.');
});
```

Inserts a picture at the specified location.

`insertInlinePictureFromBase64(base64EncodedImage: string, insertLocation: Word.InsertLocation | "Replace" | "Start" | "End" | "Before" | "After"): Word.InlinePicture;`
#### Parameters

base64EncodedImage
string

The Base64-encoded image to be inserted.

insertLocation
[Word.InsertLocation](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation) | "Replace" | "Start" | "End" | "Before" | "After"

The value must be `replace`, `start`, `end`, `before`, or `after`.

#### Returns

#### Remarks

[API set: WordApi 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/45-shapes/manage-shapes-text-boxes.yaml

await Word.run(async (context) => {
  // Inserts a picture at the start of the first text box.
  const firstShapeWithTextBox: Word.Shape = context.document.body.shapes
    .getByTypes([Word.ShapeType.textBox])
    .getFirst();
  firstShapeWithTextBox.load("type/body");
  await context.sync();

  const startRange: Word.Range = firstShapeWithTextBox.body.getRange(Word.RangeLocation.start);
  const newPic: Word.InlinePicture = startRange.insertInlinePictureFromBase64(
    getPictureBase64(),
    Word.InsertLocation.start
  );
  newPic.load();
  await context.sync();

  console.log("New inline picture properties:", newPic);
});

...

// Returns Base64-encoded image data for a sample picture.
const pictureBase64 =
  "iVBORw0KGgoAAAANSUhEUgAAAOEAAADhCAMAAAAJbSJIAAABblBMVEX+7tEYMFlyg5v8zHXVgof///+hrL77qRnIWmBEWXq6MDgAF0/i1b//8dP+79QKJ1MAIFL8yWpugZz/+O/VzLwzTXR+jaP/z3PHzdjNaWvuxrLFT1n8znmMj5fFTFP25OHlsa2wqqJGW3z7pgCbqsH936oAJlWnssRzdoLTd1HTfINbY3a7tar90IxJVG0AH1ecmJH//90gN14AFU/nxInHVFL80YQAD03qv3LUrm7cwJLWjoLenpPRdXTQgoj15sz+57/7szr93KPbiWjUvZj95LnwzLmMX3L8wmz7rib8xnP8vVz91JT8ukvTz8i8vsORkJKvsLIAD1YwPViWnKZVYHbKuqHjwo3ur2/Pa2O+OTvHVETfj1tybm9qdYlsYlnkmmC0DSPirpvAq4bj5uuono7tu5vgpannnX3ksbSKg5bv0tTclJNFSlyZgpPqwsW4go2giWdbWV+3mmuWgpRcbolURmReS2embHkiRHBcZ6c8AAALcElEQVR4nO3di1cTVx4H8AyThmC484ghFzSxEDRhIRBIMEFQA1qoVhAqYBVd3UXcri1dd7fLdv3vdybJZF73zr2TufPyzPccew49hc6H331nZkylkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiQJ6wj2hH1JLKNo9p/sPB3X8rRUau/f2f56kML2k/n5+XFDSjzPQ7l95+swCqkfzDy1hnwvsLT9FRCF1I7Fpwt5Xt6PfRmF1LgNaBAqZdyNOVGwV9AkVMq4HOshR3iCAJqFalONr1HYRQGtQsXYvrONmjKj7xae0QnVuaO0/OiOlv3lfqI/1G4jgShhnzkIfzA/SNgAUoR9d0I9g/9wfjtsAiHocWZ8fIckLA1ad/SFB0jg+AGxhgNi9FvpU7TwGVHIl+QdtR9GfaTBCOdlIlA18vIzPqZC8kCjZT+mQnI31HInpkKqRqpGDhtADFpInCuGaUe9hBghrY+Xo7+xQgnn6Xth9EuIFNIPpDDsy6cISvg1tVGkkB4Y+ZlCjU34lBrIx6GCitAyyOzQ8mA7+nvfXixCigV33xf9tYwWg3B+/ICnAsbrKFwY8nae0figwnsUq3M34aCXZ3KphPa12+2SWjYZ8v0Pa1Jx4ikRSv1ga2Y8MIzH6aElAqFlRn/vQApRuB32FXoNSRiTad0hgkxI5E8piLlOStgX6DnfkBL7GhKFsS8iUfhN2FfoNWRh3ItIFsa9iBTCmBeRQhjz4ZRGGG8ilfB6jInEVVs/MTj5xUWwbSbUQNs2sZ2Kq9EilNup60qj3LUReT4mR2u2mIXyrtbx2nbjI/P+HpgTFoAYAQlU0rYJYXt3aASg+/zw8HBlkKWFuW5UkSbhsnH4RHxIKmtG8Lx2O5PJ1DhxkKqUW+hGk2gUyoJxhniE6Ivq3W0pAXQPVZ8ibHJ6qrl6JImmGppnecwn3XK7kBnEJOS4zlEUiUZh2zzLI4UQrv94GyPkOnMRJBqFyzghHKa0qfvsQk6KYF90bqUb93pZ72fz5Y+3DT6EsFqOtlC+bh1pXjSUtCq3tWTMsQm5VrSF/L6lkW7k1KsWM7jUjq3CXCFyRPOMb9hpLCtfb7TUvlWsYYUrVqG0Gm2hgbjfG2c61erxCRaYqS2J1o4YvQnDuvJeFtSV9zbfm+7hSTGD9ykpVq3ChagL1d1T/09PWLeOLdZYW2kchKbpfZMgrJ2K8RbyPKGEmRMp5kL40mURYyckFzHTjLkQrpPGmhMx3kIe/kRqp0Ux3kKlihlnY+2EE6MuhIYgiPxL25LbTMysSFEWQvjq8evs3Wu9nL15+4MdCdsvM47IWvG42q9j9c+RE4JXr29ms5pQzVtkHX9S94aG2JrquxVRqlZz7yN2Og5SW6rPJLz2BtkdlbTXN797qeS7zXX7YqdWq2VOTk7monTzBgDgPNsHmoTX3qBO2TRmP9hJpA7lRyESzafUe/c1n0V47S/EARa3YL1dh2He/Q26W2ruq9l6kL059FmFZ7giDoW41Zwq5PmwgClw/lf1+hWaEYcQXntFEMrPpzEpqBuv0EabvjCLikX4liA0n6zazpFhWLdIK8KzW0hgNmsW/sm5mcrbzsLQnjQBXWvj1HPmRshjgdpnAaFNGVhg9pYLofFDOIxQDunzVHAfX0QXwhIeOPw8J6TBBnRx3dAy1jgKzUfjGGEUi3hGKZSBA1D/TC6sngjSVEQHIfxQdMqq9p2hPbgHtvAN9YxCCD/mxwzJ54tF5R/617owtOUpuDGDLeMZSQhLRybg2LTaMi/G8nYhXwpvdQpupO3LtsFwc+YkhHBzzAzUel8RIQzzOQYAUnvnWw9mZlTUayvy7q2zM5QQ8ptlsy9/oQkv8nZhyE+3DW/zAfAtopaPrUJlR/jRUr+xsaI+hBYRwohshQX4mCyEGx+KeatvLF/ThYd5uzC8jmiKAO/esscoVMq3auepmkNdOI0QRuSRKaH0LSJd/TrhehnpUzQZXVhDCGFEHijadVyZwPUjjE/l6N+AGEvD2yVaglxkDoRww8FnLGINNZaGN+ebIqCAg506/9HJZ+iJ06gZPyqDKRLYE9qmdxSxOH1xMV1ErdqULEdAiNsmCDLkV4m+HilvqrNJGIHjbzD76dMsKn+D6+QCIsGREgJwf1HPw59/1r/4+4eRfBETgu7lYlrL4rdq4/yk/YtfRgSahaEuagDozuq+AVAjPhyRFyEhAHuzi0bgJ22IWfQGtAoBMv7zurNpo08R/qoJL70BLUJQL6Pi72226kdOZp5F6AloERZazQlbpqqnPgoV36XNZ26lnoAWIcdxUxWrsMk1/LuBUfXZeL0MgJ8Xf2Eo/E20EyvqHUadgj+9EqTuY3zp9GUP+OuDf4w6TdiF8H3/Dg0TsTK4hao+TIGdEewh2qehoX7+fLn4T49A42nivxqDO1AmKjYgJw2TqzJ6EMWpgH2i4vc2ypiE8J4GNBArtjvfuX6bZQF0LKAWj53QKNxoGAwTlUpF+TOBBHLiCgMhuEHhS3tuowbhsemGvuaUOk0gfeptRl3vQEILZVZCTQj/bb0B3CmSZyElkEEJB0J9lKHKsddWCnCTIPsS9oXw95YboOe7/SgrmH7IoIR94T1XFeQ6k96EYJYOmPY62Q+FJVc+ruPxMRtlmqADMmmkPeFv1gdpHJuo5PmZRUpfOs2ihKrwvUR2aRE7np8epu2EbEZSVfh7jt7XWimseQVSt1FGwrF3tBNhVWotMVh1g0vqRvofJsA8uQ9WG51WQ1wp11k8we+ihGwGmjH0ytPYMnPlgrqEYbQxpO+FaY97+0GwS88h8HiS7UkUPZCJcILYRptsT6HcNFIWwisisMX4MWHq5QwbIRnI/HkTFyMpCyHJx2QjaBG6KKH3AwziMMrlmL9UohukcIrYRpmcVpjiaqDxKqyQp3rWw0ywQvIo48djbQEKKRZrnMTa51boZeGdJ48yXMOHd9eMKLyqTDVFlyEDOebDzIjCqymqy3UfyY+XSNEdAxuFFc4fnpIOe59bIdWAP3o8n4l6F141/QSKvjwB7Ur4vZ8+LgI1/K/PQC4XstB3INfw4wVS9EL/gf50RGrhH/4DlWbq8dMJL0K/B5l+/HifBKXwf4EAlTmf9QafWkixamYSH17lRicMpo1yfmzxKYVBAZWxhnkzpRIGVkI/3qlIJQzMp3RE5ntgGmFQA6ka9u9UpBH+ERzQh9e3gm52BpMh3c2NPZ6FPhy2YZ9pzmYfBN5IfRGe4x9Nz84EPJL69B4whyL2iEF2Q39Wpnv4h+97RNt7gOMmVIZTh3aaDW5N2k9zjb1QqSL+/QLZmYeBApVlmy9HGeD8wU1MsotBDjT+vShafb/ADXT2XNygxSKiL8A+Ep1uwMLqgh890SlBC7ncasDErqt7eVmkVQ70L2sBddc11J8EaeRGWtNKTfVvpAnqmT3gfsJfG6ZbKEujGTunC6tz1tQ93g2G/qUtub/CJS0LR3WQKo/WysWqZE/reG5Uo4qZLNh+aXNlcYQS6B/7VhvS0Vqd/nZZchrHIx0aK7q5dxNThoiDX5r3raF0nKqzHKtEyf1JDgD1d1+m7A8Asrqk47VyR29o3n9nbtd1im/CzMMLR1u/SUdAb/ar5aa7By0QV+HuTBVMXtl8GGGzezraxXXMQ3+96bGOru6bAnNf7D608EUBgNXWKGW0nJ8BsOCtY4or1Ise5f+FKCBa2HtqBUwujWK0LqbBXMfThqVFO56CbgUNtAulwa0uYK2wkHM9WtiOecHkqRcj7UEAqH+ZwkVq5fS0ctzRcPxSNhtzC5yUc5NO03pFABQWRFc/w5jWC7oSpgr4TJoDLB0JdCfdBfH7VSbh0UPbSqnj5XvxK2aXP4P485IkSZIkSZIkSZIkSZIkSZIkSZIk8Tv/B3bBREdOWYS3AAAAAElFTkSuQmCC";
return pictureBase64;
```

Inserts OOXML at the specified location.

`insertOoxml(ooxml: string, insertLocation: Word.InsertLocation | "Replace" | "Start" | "End" | "Before" | "After"): Word.Range;`
#### Parameters

ooxml
string

The OOXML to be inserted.

insertLocation
[Word.InsertLocation](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation) | "Replace" | "Start" | "End" | "Before" | "After"

The value must be `replace`, `start`, `end`, `before`, or `after`.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Queue a command to get the current selection and then
    // create a proxy range object with the results.
    const range = context.document.getSelection();

    // Queue a command to insert OOXML in to the beginning of the range.
    range.insertOoxml("<pkg:package xmlns:pkg='http://schemas.microsoft.com/office/2006/xmlPackage'><pkg:part pkg:name='/_rels/.rels' pkg:contentType='application/vnd.openxmlformats-package.relationships+xml' pkg:padding='512'><pkg:xmlData><Relationships xmlns='http://schemas.openxmlformats.org/package/2006/relationships'><Relationship Id='rId1' Type='http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument' Target='word/document.xml'/></Relationships></pkg:xmlData></pkg:part><pkg:part pkg:name='/word/document.xml' pkg:contentType='application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml'><pkg:xmlData><w:document xmlns:w='http://schemas.openxmlformats.org/wordprocessingml/2006/main' ><w:body><w:p><w:pPr><w:spacing w:before='360' w:after='0' w:line='480' w:lineRule='auto'/><w:rPr><w:color w:val='70AD47' w:themeColor='accent6'/><w:sz w:val='28'/></w:rPr></w:pPr><w:r><w:rPr><w:color w:val='70AD47' w:themeColor='accent6'/><w:sz w:val='28'/></w:rPr><w:t>This text has formatting directly applied to achieve its font size, color, line spacing, and paragraph spacing.</w:t></w:r></w:p></w:body></w:document></pkg:xmlData></pkg:part></pkg:package>", Word.InsertLocation.start);

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('OOXML added to the beginning of the range.');
});

// Read "Create better add-ins for Word with Office Open XML" for guidance on working with OOXML.
// https://learn.microsoft.com/office/dev/add-ins/word/create-better-add-ins-for-word-with-office-open-xml
```

Inserts a paragraph at the specified location.

`insertParagraph(paragraphText: string, insertLocation: Word.InsertLocation.before | Word.InsertLocation.after | "Before" | "After"): Word.Paragraph;`
#### Parameters

paragraphText
string

The paragraph text to be inserted.

insertLocation
[before](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-before-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-after-member) | "Before" | "After"

The value must be `before` or `after`.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Queue a command to get the current selection and then
    // create a proxy range object with the results.
    const range = context.document.getSelection();

    // Queue a command to insert the paragraph after the range.
    range.insertParagraph('Content of a new paragraph', Word.InsertLocation.after);

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('Paragraph added to the end of the range.');
});
```

Inserts a floating picture in front of text with its anchor at the beginning of the range.

`insertPictureFromBase64(base64EncodedImage: string, insertShapeOptions?: Word.InsertShapeOptions): Word.Shape;`
#### Parameters

base64EncodedImage
string

The Base64-encoded image to be inserted.

insertShapeOptions[Word.InsertShapeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.insertshapeoptions)
Optional. The location and size of the picture. The default location is (0, 0) and the default size is the image's original size.

#### Returns

#### Remarks

[API set: WordApiDesktop 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts a table with the specified number of rows and columns.

`insertTable(rowCount: number, columnCount: number, insertLocation: Word.InsertLocation.before | Word.InsertLocation.after | "Before" | "After", values?: string[][]): Word.Table;`
#### Parameters

rowCount
number

The number of rows in the table.

columnCount
number

The number of columns in the table.

insertLocation
[before](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-before-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-after-member) | "Before" | "After"

The value must be `before` or `after`.

values
string[][]

Optional 2D array. Cells are filled if the corresponding strings are specified in the array.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts text at the specified location.

`insertText(text: string, insertLocation: Word.InsertLocation | "Replace" | "Start" | "End" | "Before" | "After"): Word.Range;`
#### Parameters

text
string

Text to be inserted.

insertLocation
[Word.InsertLocation](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation) | "Replace" | "Start" | "End" | "Before" | "After"

The value must be `replace`, `start`, `end`, `before`, or `after`.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Queue a command to get the current selection and then
    // create a proxy range object with the results.
    const range = context.document.getSelection();

    // Queue a command to insert the paragraph at the end of the range.
    range.insertText('New text inserted into the range.', Word.InsertLocation.end);

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('Text added to the end of the range.');
});
```

Inserts a floating text box in front of text with its anchor at the beginning of the range.

`insertTextBox(text?: string, insertShapeOptions?: Word.InsertShapeOptions): Word.Shape;`
#### Parameters

text
string

Optional. The text to insert into the text box.

insertShapeOptions[Word.InsertShapeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.insertshapeoptions)
Optional. The location and size of the text box. The default location and size is (0, 0, 100, 100).

#### Returns

#### Remarks

[API set: WordApiDesktop 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/45-shapes/manage-shapes-text-boxes.yaml

await Word.run(async (context) => {
  // Inserts a text box at the beginning of the selection.
  const range: Word.Range = context.document.getSelection();
  const insertShapeOptions: Word.InsertShapeOptions = {
    top: 0,
    left: 0,
    height: 100,
    width: 100
  };

  const newTextBox: Word.Shape = range.insertTextBox("placeholder text", insertShapeOptions);
  await context.sync();

  console.log("Inserted a text box at the beginning of the current selection.");
});
```

Returns a new range as the intersection of this range with another range. This range isn't changed. Throws an `ItemNotFound` error if the two ranges aren't overlapped or adjacent.

`intersectWith(range: Word.Range): Word.Range;`
#### Parameters

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Returns a new range as the intersection of this range with another range. This range isn't changed. If the two ranges aren't overlapped or adjacent, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`intersectWithOrNullObject(range: Word.Range): Word.Range;`
#### Parameters

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

`load(options?: Word.Interfaces.RangeLoadOptions): Word.Range;`
#### Parameters

#### Returns

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

`load(propertyNames?: string | string[]): Word.Range;`
#### Parameters

propertyNames
string | string[]

A comma-delimited string or an array of strings that specify the properties to load.

#### Returns

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

```
load(propertyNamesAndPaths?: {
            select?: string;
            expand?: string;
        }): Word.Range;
```

#### Parameters

propertyNamesAndPaths
{ select?: string; expand?: string; }

`propertyNamesAndPaths.select` is a comma-delimited string that specifies the properties to load, and `propertyNamesAndPaths.expand` is a comma-delimited string that specifies the navigation properties to load.

#### Returns

Removes the highlight added by the `highlight` method if any.

`removeHighlight(): void;`
#### Returns

void

#### Remarks

[API set: WordApi 1.8](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Performs a search with the specified search options on the scope of the `Range` object. The search results are a collection of `Range` objects.

```
search(searchText: string, searchOptions?: Word.SearchOptions | {
            ignorePunct?: boolean;
            ignoreSpace?: boolean;
            matchCase?: boolean;
            matchPrefix?: boolean;
            matchSuffix?: boolean;
            matchWholeWord?: boolean;
            matchWildcards?: boolean;
        }): Word.RangeCollection;
```

#### Parameters

searchText
string

The search text.

searchOptions
[Word.SearchOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.searchoptions) | { ignorePunct?: boolean; ignoreSpace?: boolean; matchCase?: boolean; matchPrefix?: boolean; matchSuffix?: boolean; matchWholeWord?: boolean; matchWildcards?: boolean; }

Optional. Options for the search.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Selects and navigates the Word UI to the range.

`select(selectionMode?: Word.SelectionMode): void;`
#### Parameters

selectionMode[Word.SelectionMode](https://learn.microsoft.com/en-us/javascript/api/word/word.selectionmode)
Optional. The selection mode must be `select`, `start`, or `end`. `select` is the default.

#### Returns

void

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Queue a command to get the current selection and then
    // create a proxy range object with the results.
    const range = context.document.getSelection();

    // Queue a command to insert HTML in to the beginning of the range.
    range.insertHtml('<strong>This is text inserted with range.insertHtml()</strong>', Word.InsertLocation.start);

    // Queue a command to select the HTML that was inserted.
    range.select();

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('Selected the range.');
});
```

Selects and navigates the Word UI to the range.

`select(selectionMode?: "Select" | "Start" | "End"): void;`
#### Parameters

selectionMode
"Select" | "Start" | "End"

Optional. The selection mode must be `select`, `start`, or `end`. `select` is the default.

#### Returns

void

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Sets multiple properties of an object at the same time. You can pass either a plain object with the appropriate properties, or another API object of the same type.

`set(properties: Interfaces.RangeUpdateData, options?: OfficeExtension.UpdateOptions): void;`
#### Parameters

properties[Word.Interfaces.RangeUpdateData](https://learn.microsoft.com/en-us/javascript/api/word/word.interfaces.rangeupdatedata)
A JavaScript object with properties that are structured isomorphically to the properties of the object on which the method is called.

#### Returns

void

Sets multiple properties on the object at the same time, based on an existing loaded object.

`set(properties: Word.Range): void;`
#### Parameters

#### Returns

void

Splits the range into child ranges by using delimiters.

`split(delimiters: string[], multiParagraphs?: boolean, trimDelimiters?: boolean, trimSpacing?: boolean): Word.RangeCollection;`
#### Parameters

delimiters
string[]

The delimiters as an array of strings.

multiParagraphs
boolean

Optional. Indicates whether a returned child range can cover multiple paragraphs. Default is `false` which indicates that the paragraph boundaries are also used as delimiters.

trimDelimiters
boolean

Optional. Indicates whether to trim delimiters from the ranges in the range collection. Default is `false` which indicates that the delimiters are included in the ranges returned in the range collection.

trimSpacing
boolean

Optional. Indicates whether to trim spacing characters (spaces, tabs, column breaks, and paragraph end marks) from the start and end of the ranges returned in the range collection. Default is `false` which indicates that spacing characters at the start and end of the ranges are included in the range collection.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Overrides the JavaScript `toJSON()` method in order to provide more useful output when an API object is passed to `JSON.stringify()`. (`JSON.stringify`, in turn, calls the `toJSON` method of the object that's passed to it.) Whereas the original `Word.Range` object is an API object, the `toJSON` method returns a plain JavaScript object (typed as `Word.Interfaces.RangeData`) that contains shallow copies of any loaded child properties from the original object.

`toJSON(): Word.Interfaces.RangeData;`
#### Returns

Track the object for automatic adjustment based on surrounding changes in the document. This call is a shorthand for [context.trackedObjects.add(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). If you're using this object across `.sync` calls and outside the sequential execution of a ".run" batch, and get an "InvalidObjectPath" error when setting a property or invoking a method on the object, you need to add the object to the tracked object collection when the object was first created. If this object is part of a collection, you should also track the parent collection.

`track(): Word.Range;`
#### Returns

Release the memory associated with this object, if it has previously been tracked. This call is shorthand for [context.trackedObjects.remove(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). Having many tracked objects slows down the host application, so please remember to free any objects you add, once you're done using them. You'll need to call `context.sync()` before the memory release takes effect.

`untrack(): Word.Range;`
#### Returns

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Occurs when new comments are added.

`readonly onCommentAdded: OfficeExtension.EventHandlers<Word.CommentEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Occurs when a comment or its reply is changed.

`readonly onCommentChanged: OfficeExtension.EventHandlers<Word.CommentEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Occurs when a comment is deselected.

`readonly onCommentDeselected: OfficeExtension.EventHandlers<Word.CommentEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Occurs when a comment is selected.

`readonly onCommentSelected: OfficeExtension.EventHandlers<Word.CommentEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)




# SOURCE: https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph
---
Title: Word.Paragraph class - Office Add-ins

URL Source: https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph

Published Time: Fri, 24 Apr 2026 03:14:03 GMT

Markdown Content:
Represents a single paragraph in a selection, range, content control, or document body.

Extends

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

*   [Word.Body](https://learn.microsoft.com/en-us/javascript/api/word/word.body): [insertParagraph](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-insertparagraph-member(1))
*   [Word.ContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol): [insertParagraph](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-insertparagraph-member(1))
*   [Word.Document](https://learn.microsoft.com/en-us/javascript/api/word/word.document): [getParagraphByUniqueLocalId](https://learn.microsoft.com/en-us/javascript/api/word/word.document#word-word-document-getparagraphbyuniquelocalid-member(1))
*   [Word.InlinePicture](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture): [insertParagraph](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-insertparagraph-member(1)), [paragraph](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-paragraph-member)
*   [Word.List](https://learn.microsoft.com/en-us/javascript/api/word/word.list): [insertParagraph](https://learn.microsoft.com/en-us/javascript/api/word/word.list#word-word-list-insertparagraph-member(1))
*   [Word.ListItem](https://learn.microsoft.com/en-us/javascript/api/word/word.listitem): [getAncestor](https://learn.microsoft.com/en-us/javascript/api/word/word.listitem#word-word-listitem-getancestor-member(1)), [getAncestorOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.listitem#word-word-listitem-getancestorornullobject-member(1))
*   [Word.ParagraphCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraphcollection): [add](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraphcollection#word-word-paragraphcollection-add-member(1)), [getFirst](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraphcollection#word-word-paragraphcollection-getfirst-member(1)), [getFirstOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraphcollection#word-word-paragraphcollection-getfirstornullobject-member(1)), [getLast](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraphcollection#word-word-paragraphcollection-getlast-member(1)), [getLastOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraphcollection#word-word-paragraphcollection-getlastornullobject-member(1)), [items](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraphcollection#word-word-paragraphcollection-items-member)
*   [Word.Range](https://learn.microsoft.com/en-us/javascript/api/word/word.range): [insertParagraph](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-insertparagraph-member(1))
*   [Word.Table](https://learn.microsoft.com/en-us/javascript/api/word/word.table): [getParagraphAfter](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-getparagraphafter-member(1)), [getParagraphAfterOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-getparagraphafterornullobject-member(1)), [getParagraphBefore](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-getparagraphbefore-member(1)), [getParagraphBeforeOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-getparagraphbeforeornullobject-member(1)), [insertParagraph](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-insertparagraph-member(1))

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/get-paragraph-on-insertion-point.yaml

await Word.run(async (context) => {
  // The collection of paragraphs of the current selection returns the full paragraphs contained in it.
  const paragraph: Word.Paragraph = context.document.getSelection().paragraphs.getFirst();
  paragraph.load("text");

  await context.sync();
  console.log(paragraph.text);
});
```

[alignment](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-alignment-member)Specifies the alignment for a paragraph. The value can be `left`, `centered`, `right`, or `justified`.
[borders](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-borders-member)Returns a `BorderUniversalCollection` object that represents all the borders for the paragraph.
[content Controls](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-contentcontrols-member)Gets the collection of `ContentControl` objects in the paragraph.
[context](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-context-member)The request context associated with the object. This connects the add-in's process to the Office host application's process.
[endnotes](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-endnotes-member)Gets the collection of endnotes in the paragraph.
[fields](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-fields-member)Gets the collection of fields in the paragraph.
[first Line Indent](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-firstlineindent-member)Specifies the value, in points, for a first line or hanging indent. Use a positive value to set a first-line indent, and use a negative value to set a hanging indent.
[font](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-font-member)Gets the text format of the paragraph. Use this to get and set font name, size, color, and other properties.
[footnotes](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-footnotes-member)Gets the collection of footnotes in the paragraph.
[inline Pictures](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-inlinepictures-member)Gets the collection of `InlinePicture` objects in the paragraph. The collection doesn't include floating images.
[is Last Paragraph](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-islastparagraph-member)Indicates the paragraph is the last one inside its parent body.
[is List Item](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-islistitem-member)Checks whether the paragraph is a list item.
[left Indent](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-leftindent-member)Specifies the left indent value, in points, for the paragraph.
[line Spacing](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-linespacing-member)Specifies the line spacing, in points, for the specified paragraph. In the Word UI, this value is divided by 12.
[line Unit After](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-lineunitafter-member)Specifies the amount of spacing, in grid lines, after the paragraph.
[line Unit Before](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-lineunitbefore-member)Specifies the amount of spacing, in grid lines, before the paragraph.
[list](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-list-member)Gets the List to which this paragraph belongs. Throws an `ItemNotFound` error if the paragraph isn't in a list.
[list Item](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-listitem-member)Gets the ListItem for the paragraph. Throws an `ItemNotFound` error if the paragraph isn't part of a list.
[list Item OrNull Object](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-listitemornullobject-member)Gets the ListItem for the paragraph. If the paragraph isn't part of a list, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[list OrNull Object](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-listornullobject-member)Gets the List to which this paragraph belongs. If the paragraph isn't in a list, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[outline Level](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-outlinelevel-member)Specifies the outline level for the paragraph.
[parent Body](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-parentbody-member)Gets the parent body of the paragraph.
[parent Content Control](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-parentcontentcontrol-member)Gets the content control that contains the paragraph. Throws an `ItemNotFound` error if there isn't a parent content control.
[parent Content Control OrNull Object](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-parentcontentcontrolornullobject-member)Gets the content control that contains the paragraph. If there isn't a parent content control, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[parent Table](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-parenttable-member)Gets the table that contains the paragraph. Throws an `ItemNotFound` error if it isn't contained in a table.
[parent Table Cell](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-parenttablecell-member)Gets the table cell that contains the paragraph. Throws an `ItemNotFound` error if it isn't contained in a table cell.
[parent Table Cell OrNull Object](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-parenttablecellornullobject-member)Gets the table cell that contains the paragraph. If it isn't contained in a table cell, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[parent Table OrNull Object](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-parenttableornullobject-member)Gets the table that contains the paragraph. If it isn't contained in a table, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[right Indent](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-rightindent-member)Specifies the right indent value, in points, for the paragraph.
[shading](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-shading-member)Returns a `ShadingUniversal` object that refers to the shading formatting for the paragraph.
[shapes](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-shapes-member)Gets the collection of `Shape` objects anchored in the paragraph, including both inline and floating shapes. Currently, only the following shapes are supported: text boxes, geometric shapes, groups, pictures, and canvases.
[space After](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-spaceafter-member)Specifies the spacing, in points, after the paragraph.
[space Before](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-spacebefore-member)Specifies the spacing, in points, before the paragraph.
[style](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-style-member)Specifies the style name for the paragraph. Use this property for custom styles and localized style names. To use the built-in styles that are portable between locales, see the "styleBuiltIn" property.
[style Built In](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-stylebuiltin-member)Specifies the built-in style name for the paragraph. Use this property for built-in styles that are portable between locales. To use custom styles or localized style names, see the "style" property.
[table Nesting Level](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-tablenestinglevel-member)Gets the level of the paragraph's table. It returns 0 if the paragraph isn't in a table.
[text](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-text-member)Gets the text of the paragraph.
[unique Local Id](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-uniquelocalid-member)Gets a string that represents the paragraph identifier in the current session. ID is in standard 8-4-4-4-12 GUID format without curly braces and differs across sessions and coauthors.

[attach ToList(list Id, level)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-attachtolist-member(1))Lets the paragraph join an existing list at the specified level. Fails if the paragraph cannot join the list or if the paragraph is already a list item.
[clear()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-clear-member(1))Clears the contents of the `Paragraph` object. The user can perform the undo operation on the cleared content.
[close Up()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-closeup-member(1))Removes any spacing before the paragraph.
[delete()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-delete-member(1))Deletes the paragraph and its content from the document.
[detach From List()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-detachfromlist-member(1))Moves this paragraph out of its list, if the paragraph is a list item.
[get Annotations()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-getannotations-member(1))Gets annotations set on this `Paragraph` object.
[get Comments()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-getcomments-member(1))Gets comments associated with the paragraph.
[get Content Controls(options)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-getcontentcontrols-member(1))Gets the currently supported content controls in the paragraph.
[get Html()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-gethtml-member(1))Gets an HTML representation of the `Paragraph` object. When rendered in a web page or HTML viewer, the formatting will be a close, but not exact, match for the formatting of the document. This method doesn't return the exact same HTML for the same document on different platforms (Windows, Mac, Word on the web, etc.). If you need exact fidelity, or consistency across platforms, use `Paragraph.getOoxml()` and convert the returned XML to HTML.
[get Next()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-getnext-member(1))Gets the next paragraph. Throws an `ItemNotFound` error if the paragraph is the last one.
[get Next OrNull Object()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-getnextornullobject-member(1))Gets the next paragraph. If the paragraph is the last one, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[get Ooxml()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-getooxml-member(1))Gets the Office Open XML (OOXML) representation of the `Paragraph` object.
[get Previous()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-getprevious-member(1))Gets the previous paragraph. Throws an `ItemNotFound` error if the paragraph is the first one.
[get Previous OrNull Object()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-getpreviousornullobject-member(1))Gets the previous paragraph. If the paragraph is the first one, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[get Range(range Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-getrange-member(1))Gets the whole paragraph, or the starting or ending point of the paragraph, as a range.
[get Reviewed Text(change Tracking Version)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-getreviewedtext-member(1))Gets reviewed text based on `ChangeTrackingVersion` selection.
[get Reviewed Text(change Tracking Version)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-getreviewedtext-member(2))Gets reviewed text based on `ChangeTrackingVersion` selection.
[get Text(options)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-gettext-member(1))Returns the text of the paragraph. This excludes equations, graphics (e.g., images, videos, drawings), and special characters that mark various content (e.g., for content controls, fields, comments, footnotes, endnotes). By default, hidden text and text marked as deleted are excluded.
[get Text Ranges(ending Marks, trim Spacing)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-gettextranges-member(1))Gets the text ranges in the paragraph by using punctuation marks and other ending marks.
[get Tracked Changes()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-gettrackedchanges-member(1))Gets the collection of the `TrackedChange` objects in the paragraph.
[indent()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-indent-member(1))Indents the paragraph by one level.
[indent Character Width(count)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-indentcharacterwidth-member(1))Indents the paragraph by a specified number of characters.
[indent First Line Character Width(count)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-indentfirstlinecharacterwidth-member(1))Indents the first line of the paragraph by the specified number of characters.
[insert Annotations(annotations)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-insertannotations-member(1))Inserts annotations on this `Paragraph` object.
[insert Break(break Type, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-insertbreak-member(1))Inserts a break at the specified location in the main document.
[insert Canvas(insert Shape Options)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-insertcanvas-member(1))Inserts a floating canvas in front of text with its anchor at the beginning of the paragraph.
[insert Content Control(content Control Type)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-insertcontentcontrol-member(1))Wraps the `Paragraph` object with a content control.
[insert File From Base64(base64File, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-insertfilefrombase64-member(1))Inserts a document into the paragraph at the specified location.
[insert Geometric Shape(geometric Shape Type, insert Shape Options)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-insertgeometricshape-member(1))Inserts a geometric shape in front of text with its anchor at the beginning of the paragraph.
[insert Geometric Shape(geometric Shape Type, insert Shape Options)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-insertgeometricshape-member(2))Inserts a geometric shape in front of text with its anchor at the beginning of the paragraph.
[insert Html(html, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-inserthtml-member(1))Inserts HTML into the paragraph at the specified location.
[insert Inline Picture From Base64(base64Encoded Image, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-insertinlinepicturefrombase64-member(1))Inserts a picture into the paragraph at the specified location.
[insert Ooxml(ooxml, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-insertooxml-member(1))Inserts OOXML into the paragraph at the specified location.
[insert Paragraph(paragraph Text, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-insertparagraph-member(1))Inserts a paragraph at the specified location.
[insert Picture From Base64(base64Encoded Image, insert Shape Options)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-insertpicturefrombase64-member(1))Inserts a floating picture in front of text with its anchor at the beginning of the paragraph.
[insert Table(row Count, column Count, insert Location, values)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-inserttable-member(1))Inserts a table with the specified number of rows and columns.
[insert Text(text, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-inserttext-member(1))Inserts text into the paragraph at the specified location.
[insert Text Box(text, insert Shape Options)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-inserttextbox-member(1))Inserts a floating text box in front of text with its anchor at the beginning of the paragraph.
[join List()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-joinlist-member(1))Joins a list paragraph with the closest list above or below this paragraph.
[load(options)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-load-member(1))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[load(property Names)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-load-member(2))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[load(property Names And Paths)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-load-member(3))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[next(count)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-next-member(1))Returns a `Paragraph` object that represents the next paragraph.
[open OrClose Up()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-openorcloseup-member(1))Toggles the spacing before the paragraph.
[open Up()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-openup-member(1))Sets spacing before the paragraph to 12 points.
[outdent()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-outdent-member(1))Removes one level of indent for the paragraph.
[outline Demote()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-outlinedemote-member(1))Applies the next heading level style (Heading 1 through Heading 8) to the paragraph.
[outline Demote ToBody()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-outlinedemotetobody-member(1))Demotes the paragraph to body text by applying the Normal style.
[outline Promote()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-outlinepromote-member(1))Applies the previous heading level style (Heading 1 through Heading 8) to the paragraph.
[previous(count)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-previous-member(1))Returns the previous paragraph as a `Paragraph` object.
[reset()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-reset-member(1))Removes manual paragraph formatting (formatting not applied using a style).
[reset Advance To()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-resetadvanceto-member(1))Resets the paragraph that uses custom list levels to the original level settings.
[search(search Text, search Options)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-search-member(1))Performs a search with the specified search options on the scope of the `Paragraph` object. The search results are a collection of `Range` objects.
[select(selection Mode)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-select-member(1))Selects and navigates the Word UI to the paragraph.
[select(selection Mode)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-select-member(2))Selects and navigates the Word UI to the paragraph.
[select Number()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-selectnumber-member(1))Selects the number or bullet in a list.
[separate List()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-separatelist-member(1))Separates a list into two separate lists. For numbered lists, the new list restarts numbering at the starting number, usually 1.
[set(properties, options)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-set-member(1))Sets multiple properties of an object at the same time. You can pass either a plain object with the appropriate properties, or another API object of the same type.
[set(properties)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-set-member(2))Sets multiple properties on the object at the same time, based on an existing loaded object.
[space1()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-space1-member(1))Sets the paragraph to single spacing.
[space1Pt5()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-space1pt5-member(1))Sets the paragraph to 1.5-line spacing.
[space2()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-space2-member(1))Sets the paragraph to double spacing.
[split(delimiters, trim Delimiters, trim Spacing)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-split-member(1))Splits the paragraph into child ranges by using delimiters.
[start New List()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-startnewlist-member(1))Starts a new list with this paragraph. Fails if the paragraph is already a list item.
[tab Hanging Indent(count)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-tabhangingindent-member(1))Sets a hanging indent to a specified number of tab stops.
[tab Indent(count)](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-tabindent-member(1))Sets the left indent for the paragraph to a specified number of tab stops.
[toJSON()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-tojson-member(1))Overrides the JavaScript `toJSON()` method in order to provide more useful output when an API object is passed to `JSON.stringify()`. (`JSON.stringify`, in turn, calls the `toJSON` method of the object that's passed to it.) Whereas the original `Word.Paragraph` object is an API object, the `toJSON` method returns a plain JavaScript object (typed as `Word.Interfaces.ParagraphData`) that contains shallow copies of any loaded child properties from the original object.
[track()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-track-member(1))Track the object for automatic adjustment based on surrounding changes in the document. This call is a shorthand for [context.trackedObjects.add(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). If you're using this object across `.sync` calls and outside the sequential execution of a ".run" batch, and get an "InvalidObjectPath" error when setting a property or invoking a method on the object, you need to add the object to the tracked object collection when the object was first created. If this object is part of a collection, you should also track the parent collection.
[untrack()](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-untrack-member(1))Release the memory associated with this object, if it has previously been tracked. This call is shorthand for [context.trackedObjects.remove(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). Having many tracked objects slows down the host application, so please remember to free any objects you add, once you're done using them. You'll need to call `context.sync()` before the memory release takes effect.

[on Comment Added](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-oncommentadded-member)Occurs when new comments are added.
[on Comment Changed](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-oncommentchanged-member)Occurs when a comment or its reply is changed.
[on Comment Deleted](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-oncommentdeleted-member)Occurs when comments are deleted.
[on Comment Deselected](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-oncommentdeselected-member)Occurs when a comment is deselected.
[on Comment Selected](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-oncommentselected-member)Occurs when a comment is selected.

Specifies the alignment for a paragraph. The value can be `left`, `centered`, `right`, or `justified`.

`alignment: Word.Alignment | "Mixed" | "Unknown" | "Left" | "Centered" | "Right" | "Justified";`
#### Property Value

[Word.Alignment](https://learn.microsoft.com/en-us/javascript/api/word/word.alignment) | "Mixed" | "Unknown" | "Left" | "Centered" | "Right" | "Justified"

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/paragraph-properties.yaml

await Word.run(async (context) => {
  // Center last paragraph alignment.
  context.document.body.paragraphs.getLast().alignment = "Centered";

  await context.sync();
});
```

Returns a `BorderUniversalCollection` object that represents all the borders for the paragraph.

`readonly borders: Word.BorderUniversalCollection;`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of `ContentControl` objects in the paragraph.

`readonly contentControls: Word.ContentControlCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

The request context associated with the object. This connects the add-in's process to the Office host application's process.

`context: RequestContext;`
#### Property Value

Gets the collection of endnotes in the paragraph.

`readonly endnotes: Word.NoteItemCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of fields in the paragraph.

`readonly fields: Word.FieldCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the value, in points, for a first line or hanging indent. Use a positive value to set a first-line indent, and use a negative value to set a hanging indent.

`firstLineIndent: number;`
#### Property Value

number

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the text format of the paragraph. Use this to get and set font name, size, color, and other properties.

`readonly font: Word.Font;`
#### Property Value

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of footnotes in the paragraph.

`readonly footnotes: Word.NoteItemCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of `InlinePicture` objects in the paragraph. The collection doesn't include floating images.

`readonly inlinePictures: Word.InlinePictureCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Indicates the paragraph is the last one inside its parent body.

`readonly isLastParagraph: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Checks whether the paragraph is a list item.

`readonly isListItem: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the left indent value, in points, for the paragraph.

`leftIndent: number;`
#### Property Value

number

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/paragraph-properties.yaml

await Word.run(async (context) => {
  // Indent the first paragraph.
  context.document.body.paragraphs.getFirst().leftIndent = 75; //units = points

  return context.sync();
});
```

Specifies the line spacing, in points, for the specified paragraph. In the Word UI, this value is divided by 12.

`lineSpacing: number;`
#### Property Value

number

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/paragraph-properties.yaml

await Word.run(async (context) => {
  // Adjust line spacing.
  context.document.body.paragraphs.getFirst().lineSpacing = 20;

  await context.sync();
});
```

Specifies the amount of spacing, in grid lines, after the paragraph.

`lineUnitAfter: number;`
#### Property Value

number

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/paragraph-properties.yaml

await Word.run(async (context) => {
  // Set the space (in line units) after the first paragraph.
  context.document.body.paragraphs.getFirst().lineUnitAfter = 1;

  await context.sync();
});
```

Specifies the amount of spacing, in grid lines, before the paragraph.

`lineUnitBefore: number;`
#### Property Value

number

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/paragraph-properties.yaml

await Word.run(async (context) => {
  // Set the space (in line units) before the first paragraph.
  context.document.body.paragraphs.getFirst().lineUnitBefore = 1;

  await context.sync();
});
```

Gets the List to which this paragraph belongs. Throws an `ItemNotFound` error if the paragraph isn't in a list.

`readonly list: Word.List;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the ListItem for the paragraph. Throws an `ItemNotFound` error if the paragraph isn't part of a list.

`readonly listItem: Word.ListItem;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the ListItem for the paragraph. If the paragraph isn't part of a list, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`readonly listItemOrNullObject: Word.ListItem;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the List to which this paragraph belongs. If the paragraph isn't in a list, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`readonly listOrNullObject: Word.List;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the outline level for the paragraph.

`outlineLevel: number;`
#### Property Value

number

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the parent body of the paragraph.

`readonly parentBody: Word.Body;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the content control that contains the paragraph. Throws an `ItemNotFound` error if there isn't a parent content control.

`readonly parentContentControl: Word.ContentControl;`
#### Property Value

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the content control that contains the paragraph. If there isn't a parent content control, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`readonly parentContentControlOrNullObject: Word.ContentControl;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table that contains the paragraph. Throws an `ItemNotFound` error if it isn't contained in a table.

`readonly parentTable: Word.Table;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table cell that contains the paragraph. Throws an `ItemNotFound` error if it isn't contained in a table cell.

`readonly parentTableCell: Word.TableCell;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table cell that contains the paragraph. If it isn't contained in a table cell, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`readonly parentTableCellOrNullObject: Word.TableCell;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table that contains the paragraph. If it isn't contained in a table, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`readonly parentTableOrNullObject: Word.Table;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the right indent value, in points, for the paragraph.

`rightIndent: number;`
#### Property Value

number

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Returns a `ShadingUniversal` object that refers to the shading formatting for the paragraph.

`readonly shading: Word.ShadingUniversal;`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of `Shape` objects anchored in the paragraph, including both inline and floating shapes. Currently, only the following shapes are supported: text boxes, geometric shapes, groups, pictures, and canvases.

`readonly shapes: Word.ShapeCollection;`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Important: Be aware that with time, additional types of shapes may be supported. Therefore, your add-in should request and handle specific types of shapes.

Specifies the spacing, in points, after the paragraph.

`spaceAfter: number;`
#### Property Value

number

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/paragraph-properties.yaml

await Word.run(async (context) => {
  // Set the space (in points) after the first paragraph.
  context.document.body.paragraphs.getFirst().spaceAfter = 20;

  await context.sync();
});
```

Specifies the spacing, in points, before the paragraph.

`spaceBefore: number;`
#### Property Value

number

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the style name for the paragraph. Use this property for custom styles and localized style names. To use the built-in styles that are portable between locales, see the "styleBuiltIn" property.

`style: string;`
#### Property Value

string

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-styles.yaml

// Applies the specified style to a paragraph.
await Word.run(async (context) => {
  const styleName = (document.getElementById("style-name-to-use") as HTMLInputElement).value;
  if (styleName == "") {
    console.warn("Enter a style name to apply.");
    return;
  }

  const style: Word.Style = context.document.getStyles().getByNameOrNullObject(styleName);
  style.load();
  await context.sync();

  if (style.isNullObject) {
    console.warn(`There's no existing style with the name '${styleName}'.`);
  } else if (style.type != Word.StyleType.paragraph) {
    console.log(`The '${styleName}' style isn't a paragraph style.`);
  } else {
    const body: Word.Body = context.document.body;
    body.clear();
    body.insertParagraph(
      "Do you want to create a solution that extends the functionality of Word? You can use the Office Add-ins platform to extend Word clients running on the web, on a Windows desktop, or on a Mac.",
      "Start"
    );
    const paragraph: Word.Paragraph = body.paragraphs.getFirst();
    paragraph.style = style.nameLocal;
    console.log(`'${styleName}' style applied to first paragraph.`);
  }
});
```

Specifies the built-in style name for the paragraph. Use this property for built-in styles that are portable between locales. To use custom styles or localized style names, see the "style" property.

`styleBuiltIn: Word.BuiltInStyleName | "Other" | "Normal" | "Heading1" | "Heading2" | "Heading3" | "Heading4" | "Heading5" | "Heading6" | "Heading7" | "Heading8" | "Heading9" | "Toc1" | "Toc2" | "Toc3" | "Toc4" | "Toc5" | "Toc6" | "Toc7" | "Toc8" | "Toc9" | "FootnoteText" | "Header" | "Footer" | "Caption" | "FootnoteReference" | "EndnoteReference" | "EndnoteText" | "Title" | "Subtitle" | "Hyperlink" | "Strong" | "Emphasis" | "NoSpacing" | "ListParagraph" | "Quote" | "IntenseQuote" | "SubtleEmphasis" | "IntenseEmphasis" | "SubtleReference" | "IntenseReference" | "BookTitle" | "Bibliography" | "TocHeading" | "TableGrid" | "PlainTable1" | "PlainTable2" | "PlainTable3" | "PlainTable4" | "PlainTable5" | "TableGridLight" | "GridTable1Light" | "GridTable1Light_Accent1" | "GridTable1Light_Accent2" | "GridTable1Light_Accent3" | "GridTable1Light_Accent4" | "GridTable1Light_Accent5" | "GridTable1Light_Accent6" | "GridTable2" | "GridTable2_Accent1" | "GridTable2_Accent2" | "GridTable2_Accent3" | "GridTable2_Accent4" | "GridTable2_Accent5" | "GridTable2_Accent6" | "GridTable3" | "GridTable3_Accent1" | "GridTable3_Accent2" | "GridTable3_Accent3" | "GridTable3_Accent4" | "GridTable3_Accent5" | "GridTable3_Accent6" | "GridTable4" | "GridTable4_Accent1" | "GridTable4_Accent2" | "GridTable4_Accent3" | "GridTable4_Accent4" | "GridTable4_Accent5" | "GridTable4_Accent6" | "GridTable5Dark" | "GridTable5Dark_Accent1" | "GridTable5Dark_Accent2" | "GridTable5Dark_Accent3" | "GridTable5Dark_Accent4" | "GridTable5Dark_Accent5" | "GridTable5Dark_Accent6" | "GridTable6Colorful" | "GridTable6Colorful_Accent1" | "GridTable6Colorful_Accent2" | "GridTable6Colorful_Accent3" | "GridTable6Colorful_Accent4" | "GridTable6Colorful_Accent5" | "GridTable6Colorful_Accent6" | "GridTable7Colorful" | "GridTable7Colorful_Accent1" | "GridTable7Colorful_Accent2" | "GridTable7Colorful_Accent3" | "GridTable7Colorful_Accent4" | "GridTable7Colorful_Accent5" | "GridTable7Colorful_Accent6" | "ListTable1Light" | "ListTable1Light_Accent1" | "ListTable1Light_Accent2" | "ListTable1Light_Accent3" | "ListTable1Light_Accent4" | "ListTable1Light_Accent5" | "ListTable1Light_Accent6" | "ListTable2" | "ListTable2_Accent1" | "ListTable2_Accent2" | "ListTable2_Accent3" | "ListTable2_Accent4" | "ListTable2_Accent5" | "ListTable2_Accent6" | "ListTable3" | "ListTable3_Accent1" | "ListTable3_Accent2" | "ListTable3_Accent3" | "ListTable3_Accent4" | "ListTable3_Accent5" | "ListTable3_Accent6" | "ListTable4" | "ListTable4_Accent1" | "ListTable4_Accent2" | "ListTable4_Accent3" | "ListTable4_Accent4" | "ListTable4_Accent5" | "ListTable4_Accent6" | "ListTable5Dark" | "ListTable5Dark_Accent1" | "ListTable5Dark_Accent2" | "ListTable5Dark_Accent3" | "ListTable5Dark_Accent4" | "ListTable5Dark_Accent5" | "ListTable5Dark_Accent6" | "ListTable6Colorful" | "ListTable6Colorful_Accent1" | "ListTable6Colorful_Accent2" | "ListTable6Colorful_Accent3" | "ListTable6Colorful_Accent4" | "ListTable6Colorful_Accent5" | "ListTable6Colorful_Accent6" | "ListTable7Colorful" | "ListTable7Colorful_Accent1" | "ListTable7Colorful_Accent2" | "ListTable7Colorful_Accent3" | "ListTable7Colorful_Accent4" | "ListTable7Colorful_Accent5" | "ListTable7Colorful_Accent6";`
#### Property Value

[Word.BuiltInStyleName](https://learn.microsoft.com/en-us/javascript/api/word/word.builtinstylename) | "Other" | "Normal" | "Heading1" | "Heading2" | "Heading3" | "Heading4" | "Heading5" | "Heading6" | "Heading7" | "Heading8" | "Heading9" | "Toc1" | "Toc2" | "Toc3" | "Toc4" | "Toc5" | "Toc6" | "Toc7" | "Toc8" | "Toc9" | "FootnoteText" | "Header" | "Footer" | "Caption" | "FootnoteReference" | "EndnoteReference" | "EndnoteText" | "Title" | "Subtitle" | "Hyperlink" | "Strong" | "Emphasis" | "NoSpacing" | "ListParagraph" | "Quote" | "IntenseQuote" | "SubtleEmphasis" | "IntenseEmphasis" | "SubtleReference" | "IntenseReference" | "BookTitle" | "Bibliography" | "TocHeading" | "TableGrid" | "PlainTable1" | "PlainTable2" | "PlainTable3" | "PlainTable4" | "PlainTable5" | "TableGridLight" | "GridTable1Light" | "GridTable1Light_Accent1" | "GridTable1Light_Accent2" | "GridTable1Light_Accent3" | "GridTable1Light_Accent4" | "GridTable1Light_Accent5" | "GridTable1Light_Accent6" | "GridTable2" | "GridTable2_Accent1" | "GridTable2_Accent2" | "GridTable2_Accent3" | "GridTable2_Accent4" | "GridTable2_Accent5" | "GridTable2_Accent6" | "GridTable3" | "GridTable3_Accent1" | "GridTable3_Accent2" | "GridTable3_Accent3" | "GridTable3_Accent4" | "GridTable3_Accent5" | "GridTable3_Accent6" | "GridTable4" | "GridTable4_Accent1" | "GridTable4_Accent2" | "GridTable4_Accent3" | "GridTable4_Accent4" | "GridTable4_Accent5" | "GridTable4_Accent6" | "GridTable5Dark" | "GridTable5Dark_Accent1" | "GridTable5Dark_Accent2" | "GridTable5Dark_Accent3" | "GridTable5Dark_Accent4" | "GridTable5Dark_Accent5" | "GridTable5Dark_Accent6" | "GridTable6Colorful" | "GridTable6Colorful_Accent1" | "GridTable6Colorful_Accent2" | "GridTable6Colorful_Accent3" | "GridTable6Colorful_Accent4" | "GridTable6Colorful_Accent5" | "GridTable6Colorful_Accent6" | "GridTable7Colorful" | "GridTable7Colorful_Accent1" | "GridTable7Colorful_Accent2" | "GridTable7Colorful_Accent3" | "GridTable7Colorful_Accent4" | "GridTable7Colorful_Accent5" | "GridTable7Colorful_Accent6" | "ListTable1Light" | "ListTable1Light_Accent1" | "ListTable1Light_Accent2" | "ListTable1Light_Accent3" | "ListTable1Light_Accent4" | "ListTable1Light_Accent5" | "ListTable1Light_Accent6" | "ListTable2" | "ListTable2_Accent1" | "ListTable2_Accent2" | "ListTable2_Accent3" | "ListTable2_Accent4" | "ListTable2_Accent5" | "ListTable2_Accent6" | "ListTable3" | "ListTable3_Accent1" | "ListTable3_Accent2" | "ListTable3_Accent3" | "ListTable3_Accent4" | "ListTable3_Accent5" | "ListTable3_Accent6" | "ListTable4" | "ListTable4_Accent1" | "ListTable4_Accent2" | "ListTable4_Accent3" | "ListTable4_Accent4" | "ListTable4_Accent5" | "ListTable4_Accent6" | "ListTable5Dark" | "ListTable5Dark_Accent1" | "ListTable5Dark_Accent2" | "ListTable5Dark_Accent3" | "ListTable5Dark_Accent4" | "ListTable5Dark_Accent5" | "ListTable5Dark_Accent6" | "ListTable6Colorful" | "ListTable6Colorful_Accent1" | "ListTable6Colorful_Accent2" | "ListTable6Colorful_Accent3" | "ListTable6Colorful_Accent4" | "ListTable6Colorful_Accent5" | "ListTable6Colorful_Accent6" | "ListTable7Colorful" | "ListTable7Colorful_Accent1" | "ListTable7Colorful_Accent2" | "ListTable7Colorful_Accent3" | "ListTable7Colorful_Accent4" | "ListTable7Colorful_Accent5" | "ListTable7Colorful_Accent6"

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/90-scenarios/doc-assembly.yaml

await Word.run(async (context) => {
    const paragraph: Word.Paragraph = context.document.body.insertParagraph("Timeline", "End");
    paragraph.styleBuiltIn = "Heading2";
    const paragraph2: Word.Paragraph = context.document.body.insertParagraph("The Services shall commence on July 31, 2015, and shall continue through July 29, 2015.", "End");
    paragraph2.styleBuiltIn = "Normal";
    const paragraph3: Word.Paragraph = context.document.body.insertParagraph("Project Costs by Phase", "End");
    paragraph3.styleBuiltIn = "Heading2";
    // Note a content control with the title of "ProjectCosts" is added. Content will be replaced later.
    const paragraph4: Word.Paragraph = context.document.body.insertParagraph("<Add Project Costs Here>", "End");
    paragraph4.styleBuiltIn = "Normal";
    paragraph4.font.highlightColor = "#FFFF00";
    const contentControl: Word.ContentControl = paragraph4.insertContentControl();
    contentControl.title = "ProjectCosts";
    const paragraph5: Word.Paragraph = context.document.body.insertParagraph("Project Team", "End");
    paragraph5.styleBuiltIn = "Heading2";
    paragraph5.font.highlightColor = "#FFFFFF";
    const paragraph6: Word.Paragraph = context.document.body.insertParagraph("Terms of Work", "End");
    paragraph6.styleBuiltIn = "Heading1";
    const paragraph7: Word.Paragraph = context.document.body.insertParagraph("Contractor shall provide the Services and Deliverable(s) as follows:", "End");
    paragraph7.styleBuiltIn = "Normal";
    const paragraph8: Word.Paragraph = context.document.body.insertParagraph("Out-of-Pocket Expenses / Invoice Procedures", "End");
    paragraph8.styleBuiltIn = "Heading2";
    const paragraph9 : Word.Paragraph= context.document.body.insertParagraph("Client will be invoiced monthly for the consulting services and T&L expenses. Standard Contractor invoicing is assumed to be acceptable. Invoices are due upon receipt. client will be invoiced all costs associated with out-of-pocket expenses (including, without limitation, costs and expenses associated with meals, lodging, local transportation and any other applicable business expenses) listed on the invoice as a separate line item. Reimbursement for out-of-pocket expenses in connection with performance of this SOW, when authorized and up to the limits set forth in this SOW, shall be in accordance with Client's then-current published policies governing travel and associated business expenses, which information shall be provided by the Client Project Manager.", "End");
    paragraph9.styleBuiltIn = "Normal";
    // Insert a page break at the end of the document.
    context.document.body.insertBreak("Page", "End");

    await context.sync();
});
```

Gets the level of the paragraph's table. It returns 0 if the paragraph isn't in a table.

`readonly tableNestingLevel: number;`
#### Property Value

number

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the text of the paragraph.

`readonly text: string;`
#### Property Value

string

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/get-paragraph-on-insertion-point.yaml

await Word.run(async (context) => {
  // The collection of paragraphs of the current selection returns the full paragraphs contained in it.
  const paragraph: Word.Paragraph = context.document.getSelection().paragraphs.getFirst();
  paragraph.load("text");

  await context.sync();
  console.log(paragraph.text);
});
```

Gets a string that represents the paragraph identifier in the current session. ID is in standard 8-4-4-4-12 GUID format without curly braces and differs across sessions and coauthors.

`readonly uniqueLocalId: string;`
#### Property Value

string

#### Remarks

[API set: WordApi 1.6](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-annotations.yaml

// Registers event handlers.
await Word.run(async (context) => {
  eventContexts[0] = context.document.onParagraphAdded.add(paragraphChanged);
  eventContexts[1] = context.document.onParagraphChanged.add(paragraphChanged);

  eventContexts[2] = context.document.onAnnotationClicked.add(onClickedHandler);
  eventContexts[3] = context.document.onAnnotationHovered.add(onHoveredHandler);
  eventContexts[4] = context.document.onAnnotationInserted.add(onInsertedHandler);
  eventContexts[5] = context.document.onAnnotationRemoved.add(onRemovedHandler);
  eventContexts[6] = context.document.onAnnotationPopupAction.add(onPopupActionHandler);

  await context.sync();

  console.log("Event handlers registered.");
});

...

async function paragraphChanged(args: Word.ParagraphChangedEventArgs) {
  await Word.run(async (context) => {
    const results = [];
    for (let id of args.uniqueLocalIds) {
      let para = context.document.getParagraphByUniqueLocalId(id);
      para.load("uniqueLocalId");

      results.push({ para: para, text: para.getText() });
    }

    await context.sync();

    for (let result of results) {
      console.log(`${args.type}: ID ${result.para.uniqueLocalId}:-`, result.text.value);
    }
  });
}
```

Lets the paragraph join an existing list at the specified level. Fails if the paragraph cannot join the list or if the paragraph is already a list item.

`attachToList(listId: number, level: number): Word.List;`
#### Parameters

listId
number

The ID of an existing list.

level
number

The level in the list.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Clears the contents of the `Paragraph` object. The user can perform the undo operation on the cleared content.

`clear(): void;`
#### Returns

void

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Create a proxy object for the paragraphs collection.
    const paragraphs = context.document.body.paragraphs;

    // Queue a command to load the style property for all of the paragraphs.
    paragraphs.load('style');

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();

    // Queue a command to clear the contents of the first paragraph.
    paragraphs.items[0].clear();

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('Cleared the contents of the first paragraph.');
});
```

Deletes the paragraph and its content from the document.

`delete(): void;`
#### Returns

void

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Create a proxy object for the paragraphs collection.
    const paragraphs = context.document.body.paragraphs;

    // Queue a command to load the text property for all of the paragraphs.
    paragraphs.load('text');

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();

    // Queue a command to delete the first paragraph.
    paragraphs.items[0].delete();

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('Deleted the first paragraph.');
});
```

Moves this paragraph out of its list, if the paragraph is a list item.

`detachFromList(): void;`
#### Returns

void

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets annotations set on this `Paragraph` object.

`getAnnotations(): Word.AnnotationCollection;`
#### Returns

#### Remarks

[API set: WordApi 1.7](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Important: This API requires a Microsoft 365 subscription in order to work properly because of an underlying service's requirement. For more about this, see [GitHub issue 4953](https://github.com/OfficeDev/office-js/issues/4953).

Gets comments associated with the paragraph.

`getComments(): Word.CommentCollection;`
#### Returns

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the currently supported content controls in the paragraph.

`getContentControls(options?: Word.ContentControlOptions): Word.ContentControlCollection;`
#### Parameters

#### Returns

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Important: If specific types are provided in the options parameter, only content controls of supported types are returned. Be aware that an exception will be thrown on using methods of a generic [Word.ContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol) that aren't relevant for the specific type. With time, additional types of content controls may be supported. Therefore, your add-in should request and handle specific types of content controls.

Gets an HTML representation of the `Paragraph` object. When rendered in a web page or HTML viewer, the formatting will be a close, but not exact, match for the formatting of the document. This method doesn't return the exact same HTML for the same document on different platforms (Windows, Mac, Word on the web, etc.). If you need exact fidelity, or consistency across platforms, use `Paragraph.getOoxml()` and convert the returned XML to HTML.

`getHtml(): OfficeExtension.ClientResult<string>;`
#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Create a proxy object for the paragraphs collection.
    const paragraphs = context.document.body.paragraphs;

    // Queue a command to load the style property for all of the paragraphs.
    paragraphs.load('style');

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();

    // Queue a set of commands to get the HTML of the first paragraph.
    const html = paragraphs.items[0].getHtml();

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('Paragraph HTML: ' + html.value);
});
```

Gets the next paragraph. Throws an `ItemNotFound` error if the paragraph is the last one.

`getNext(): Word.Paragraph;`
#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the next paragraph. If the paragraph is the last one, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`getNextOrNullObject(): Word.Paragraph;`
#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the Office Open XML (OOXML) representation of the `Paragraph` object.

`getOoxml(): OfficeExtension.ClientResult<string>;`
#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Create a proxy object for the paragraphs collection.
    const paragraphs = context.document.body.paragraphs;

    // Queue a command to load the style property for the top 2 paragraphs.
    paragraphs.load({select: 'style', top: 2} );

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();

    // Queue a set of commands to get the OOXML of the first paragraph.
    const ooxml = paragraphs.items[0].getOoxml();

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('Paragraph OOXML: ' + ooxml.value);
});
```

Gets the previous paragraph. Throws an `ItemNotFound` error if the paragraph is the first one.

`getPrevious(): Word.Paragraph;`
#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the previous paragraph. If the paragraph is the first one, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`getPreviousOrNullObject(): Word.Paragraph;`
#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Create a proxy object for the paragraphs collection.
    const paragraphs = context.document.body.paragraphs;

    // Queue a command to load the text property for all of the paragraphs.
    paragraphs.load('text');

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();

    // Queue commands to create a proxy object for the next-to-last paragraph.
    const indexOfLastParagraph = paragraphs.items.length - 1;
    const precedingParagraph = paragraphs.items[indexOfLastParagraph].getPreviousOrNullObject();

    // Queue a command to load the text of the preceding paragraph.
    precedingParagraph.load('text');

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    if (precedingParagraph.isNullObject) {
        console.log('There are no paragraphs before the current one.');
    } else {
        console.log('The preceding paragraph is: ' + precedingParagraph.text);
    }
});
```

Gets the whole paragraph, or the starting or ending point of the paragraph, as a range.

`getRange(rangeLocation?: Word.RangeLocation.whole | Word.RangeLocation.start | Word.RangeLocation.end | Word.RangeLocation.after | Word.RangeLocation.content | "Whole" | "Start" | "End" | "After" | "Content"): Word.Range;`
#### Parameters

rangeLocation
[whole](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-whole-member) | [start](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-end-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-after-member) | [content](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-content-member) | "Whole" | "Start" | "End" | "After" | "Content"

Optional. The range location must be `whole`, `start`, `end`, `after`, or `content`.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/get-paragraph-on-insertion-point.yaml

await Word.run(async (context) => {
  // Get the complete sentence (as range) associated with the insertion point.
  const sentences: Word.RangeCollection = context.document
    .getSelection()
    .getTextRanges(["."] /* Using the "." as delimiter */, false /*means without trimming spaces*/);
  sentences.load("$none");
  await context.sync();

  // Expand the range to the end of the paragraph to get all the complete sentences.
  const sentencesToTheEndOfParagraph: Word.RangeCollection = sentences.items[0]
    .getRange()
    .expandTo(
      context.document
        .getSelection()
        .paragraphs.getFirst()
        .getRange(Word.RangeLocation.end)
    )
    .getTextRanges(["."], false /* Don't trim spaces*/);
  sentencesToTheEndOfParagraph.load("text");
  await context.sync();

  for (let i = 0; i < sentencesToTheEndOfParagraph.items.length; i++) {
    console.log(sentencesToTheEndOfParagraph.items[i].text);
  }
});
```

Gets reviewed text based on `ChangeTrackingVersion` selection.

`getReviewedText(changeTrackingVersion?: Word.ChangeTrackingVersion): OfficeExtension.ClientResult<string>;`
#### Parameters

#### Returns

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets reviewed text based on `ChangeTrackingVersion` selection.

`getReviewedText(changeTrackingVersion?: "Original" | "Current"): OfficeExtension.ClientResult<string>;`
#### Parameters

changeTrackingVersion
"Original" | "Current"

Optional. The value must be `original` or `current`. The default is `current`.

#### Returns

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Returns the text of the paragraph. This excludes equations, graphics (e.g., images, videos, drawings), and special characters that mark various content (e.g., for content controls, fields, comments, footnotes, endnotes). By default, hidden text and text marked as deleted are excluded.

```
getText(options?: Word.GetTextOptions | {
            IncludeHiddenText?: boolean;
            IncludeTextMarkedAsDeleted?: boolean;
        }): OfficeExtension.ClientResult<string>;
```

#### Parameters

options
[Word.GetTextOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.gettextoptions) | { IncludeHiddenText?: boolean; IncludeTextMarkedAsDeleted?: boolean; }

Optional. Options that define whether the final result should include hidden text and text marked as deleted.

#### Returns

#### Remarks

[API set: WordApi 1.7](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the text ranges in the paragraph by using punctuation marks and other ending marks.

`getTextRanges(endingMarks: string[], trimSpacing?: boolean): Word.RangeCollection;`
#### Parameters

endingMarks
string[]

The punctuation marks and other ending marks as an array of strings.

trimSpacing
boolean

Optional. Indicates whether to trim spacing characters (spaces, tabs, column breaks, and paragraph end marks) from the start and end of the ranges returned in the range collection. Default is `false` which indicates that spacing characters at the start and end of the ranges are included in the range collection.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of the `TrackedChange` objects in the paragraph.

`getTrackedChanges(): Word.TrackedChangeCollection;`
#### Returns

#### Remarks

[API set: WordApi 1.6](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Indents the paragraph by a specified number of characters.

`indentCharacterWidth(count: number): void;`
#### Parameters

count
number

The number of characters for the indent.

#### Returns

void

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Indents the first line of the paragraph by the specified number of characters.

`indentFirstLineCharacterWidth(count: number): void;`
#### Parameters

count
number

The number of characters for the first line indent.

#### Returns

void

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts annotations on this `Paragraph` object.

`insertAnnotations(annotations: Word.AnnotationSet): OfficeExtension.ClientResult<string[]>;`
#### Parameters

#### Returns

An array of the inserted annotations identifiers.

#### Remarks

[API set: WordApi 1.7](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Important: This API requires a Microsoft 365 subscription in order to work properly because of an underlying service's requirement. For more about this, see [GitHub issue 4953](https://github.com/OfficeDev/office-js/issues/4953).

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-annotations.yaml

// Adds annotations to the selected paragraph.
await Word.run(async (context) => {
  const paragraph: Word.Paragraph = context.document.getSelection().paragraphs.getFirst();
  const options: Word.CritiquePopupOptions = {
    brandingTextResourceId: "PG.TabLabel",
    subtitleResourceId: "PG.HelpCommand.TipTitle",
    titleResourceId: "PG.HelpCommand.Label",
    suggestions: ["suggestion 1", "suggestion 2", "suggestion 3"]
  };
  const critique1: Word.Critique = {
    colorScheme: Word.CritiqueColorScheme.red,
    start: 1,
    length: 3,
    popupOptions: options
  };
  const critique2: Word.Critique = {
    colorScheme: Word.CritiqueColorScheme.green,
    start: 6,
    length: 1,
    popupOptions: options
  };
  const critique3: Word.Critique = {
    colorScheme: Word.CritiqueColorScheme.blue,
    start: 10,
    length: 3,
    popupOptions: options
  };
  const critique4: Word.Critique = {
    colorScheme: Word.CritiqueColorScheme.lavender,
    start: 14,
    length: 3,
    popupOptions: options
  };
  const critique5: Word.Critique = {
    colorScheme: Word.CritiqueColorScheme.berry,
    start: 18,
    length: 10,
    popupOptions: options
  };
  const annotationSet: Word.AnnotationSet = {
    critiques: [critique1, critique2, critique3, critique4, critique5]
  };

  const annotationIds = paragraph.insertAnnotations(annotationSet);

  await context.sync();

  console.log("Annotations inserted:", annotationIds.value);
});
```

Inserts a break at the specified location in the main document.

`insertBreak(breakType: Word.BreakType | "Page" | "Next" | "SectionNext" | "SectionContinuous" | "SectionEven" | "SectionOdd" | "Line", insertLocation: Word.InsertLocation.before | Word.InsertLocation.after | "Before" | "After"): void;`
#### Parameters

breakType
[Word.BreakType](https://learn.microsoft.com/en-us/javascript/api/word/word.breaktype) | "Page" | "Next" | "SectionNext" | "SectionContinuous" | "SectionEven" | "SectionOdd" | "Line"

The break type to add to the document.

insertLocation
[before](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-before-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-after-member) | "Before" | "After"

The value must be `before` or `after`.

#### Returns

void

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/insert-line-and-page-breaks.yaml

Word.run(async (context) => {
  context.document.body.paragraphs.getFirst().insertBreak(Word.BreakType.line, "After");

  await context.sync();
  console.log("success");
});
```

Inserts a floating canvas in front of text with its anchor at the beginning of the paragraph.

`insertCanvas(insertShapeOptions?: Word.InsertShapeOptions): Word.Shape;`
#### Parameters

insertShapeOptions[Word.InsertShapeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.insertshapeoptions)
Optional. The location and size of canvas. The default location and size is (0, 0, 300, 200).

#### Returns

#### Remarks

[API set: WordApiDesktop 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Wraps the `Paragraph` object with a content control.

`insertContentControl(contentControlType?: Word.ContentControlType.richText | Word.ContentControlType.plainText | Word.ContentControlType.checkBox | Word.ContentControlType.dropDownList | Word.ContentControlType.comboBox | Word.ContentControlType.buildingBlockGallery | Word.ContentControlType.datePicker | Word.ContentControlType.repeatingSection | Word.ContentControlType.picture | Word.ContentControlType.group | "RichText" | "PlainText" | "CheckBox" | "DropDownList" | "ComboBox" | "BuildingBlockGallery" | "DatePicker" | "RepeatingSection" | "Picture" | "Group"): Word.ContentControl;`
#### Parameters

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Note: The `contentControlType` parameter was introduced in WordApi 1.5. `plainText` support was added in WordApi 1.5. `checkBox` support was added in WordApi 1.7. `dropDownList` and `comboBox` support was added in WordApi 1.9. Support for `buildingBlockGallery`, `datePicker`, `group`, `picture`, and `repeatingSection` was added in WordApiDesktop 1.3.

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/10-content-controls/insert-and-change-content-controls.yaml

// Traverses each paragraph of the document and wraps a content control on each with either a even or odd tags.
await Word.run(async (context) => {
  let paragraphs = context.document.body.paragraphs;
  paragraphs.load("$none"); // Don't need any properties; just wrap each paragraph with a content control.

  await context.sync();

  for (let i = 0; i < paragraphs.items.length; i++) {
    let contentControl = paragraphs.items[i].insertContentControl();
    // For even, tag "even".
    if (i % 2 === 0) {
      contentControl.tag = "even";
    } else {
      contentControl.tag = "odd";
    }
  }
  console.log("Content controls inserted: " + paragraphs.items.length);

  await context.sync();
});
```

Inserts a document into the paragraph at the specified location.

`insertFileFromBase64(base64File: string, insertLocation: Word.InsertLocation.replace | Word.InsertLocation.start | Word.InsertLocation.end | "Replace" | "Start" | "End"): Word.Range;`
#### Parameters

base64File
string

The Base64-encoded content of a .docx file.

insertLocation
[replace](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-replace-member) | [start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | "Replace" | "Start" | "End"

The value must be `replace`, `start`, or `end`.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Insertion isn't supported if the document being inserted contains an ActiveX control (likely in a form field). Consider replacing such a form field with a content control or other option appropriate for your scenario.

Inserts a geometric shape in front of text with its anchor at the beginning of the paragraph.

`insertGeometricShape(geometricShapeType: Word.GeometricShapeType, insertShapeOptions?: Word.InsertShapeOptions): Word.Shape;`
#### Parameters

insertShapeOptions[Word.InsertShapeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.insertshapeoptions)
Optional. The location and size of the geometric shape. The default location and size is (0, 0, 100, 100).

#### Returns

#### Remarks

[API set: WordApiDesktop 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/45-shapes/group-ungroup.yaml

await Word.run(async (context) => {
  const body: Word.Body = context.document.body;
  body.clear();
  const lastParagraph: Word.Paragraph = body.paragraphs.getLast();

  // Inserts a text box.
  const textBoxOptions: Word.InsertShapeOptions = {
    top: 0,
    left: 0,
    height: 100,
    width: 100,
  };
  lastParagraph.insertTextBox("placeholder text", textBoxOptions);

  // Inserts a geometric shape.
  const geometricShapeOptions: Word.InsertShapeOptions = {
    height: 120,
    width: 120,
    left: 120,
  };
  lastParagraph.insertGeometricShape(Word.GeometricShapeType.star24, geometricShapeOptions);

  // Inserts a picture.
  const pictureOptions: Word.InsertShapeOptions = {
    top: 120,
    left: 60,
    height: 150,
    width: 150,
  };
  lastParagraph.insertPictureFromBase64(getPictureBase64(), pictureOptions);

  await context.sync();
});
```

Inserts a geometric shape in front of text with its anchor at the beginning of the paragraph.

`insertGeometricShape(geometricShapeType: "LineInverse" | "Triangle" | "RightTriangle" | "Rectangle" | "Diamond" | "Parallelogram" | "Trapezoid" | "NonIsoscelesTrapezoid" | "Pentagon" | "Hexagon" | "Heptagon" | "Octagon" | "Decagon" | "Dodecagon" | "Star4" | "Star5" | "Star6" | "Star7" | "Star8" | "Star10" | "Star12" | "Star16" | "Star24" | "Star32" | "RoundRectangle" | "Round1Rectangle" | "Round2SameRectangle" | "Round2DiagonalRectangle" | "SnipRoundRectangle" | "Snip1Rectangle" | "Snip2SameRectangle" | "Snip2DiagonalRectangle" | "Plaque" | "Ellipse" | "Teardrop" | "HomePlate" | "Chevron" | "PieWedge" | "Pie" | "BlockArc" | "Donut" | "NoSmoking" | "RightArrow" | "LeftArrow" | "UpArrow" | "DownArrow" | "StripedRightArrow" | "NotchedRightArrow" | "BentUpArrow" | "LeftRightArrow" | "UpDownArrow" | "LeftUpArrow" | "LeftRightUpArrow" | "QuadArrow" | "LeftArrowCallout" | "RightArrowCallout" | "UpArrowCallout" | "DownArrowCallout" | "LeftRightArrowCallout" | "UpDownArrowCallout" | "QuadArrowCallout" | "BentArrow" | "UturnArrow" | "CircularArrow" | "LeftCircularArrow" | "LeftRightCircularArrow" | "CurvedRightArrow" | "CurvedLeftArrow" | "CurvedUpArrow" | "CurvedDownArrow" | "SwooshArrow" | "Cube" | "Can" | "LightningBolt" | "Heart" | "Sun" | "Moon" | "SmileyFace" | "IrregularSeal1" | "IrregularSeal2" | "FoldedCorner" | "Bevel" | "Frame" | "HalfFrame" | "Corner" | "DiagonalStripe" | "Chord" | "Arc" | "LeftBracket" | "RightBracket" | "LeftBrace" | "RightBrace" | "BracketPair" | "BracePair" | "Callout1" | "Callout2" | "Callout3" | "AccentCallout1" | "AccentCallout2" | "AccentCallout3" | "BorderCallout1" | "BorderCallout2" | "BorderCallout3" | "AccentBorderCallout1" | "AccentBorderCallout2" | "AccentBorderCallout3" | "WedgeRectCallout" | "WedgeRRectCallout" | "WedgeEllipseCallout" | "CloudCallout" | "Cloud" | "Ribbon" | "Ribbon2" | "EllipseRibbon" | "EllipseRibbon2" | "LeftRightRibbon" | "VerticalScroll" | "HorizontalScroll" | "Wave" | "DoubleWave" | "Plus" | "FlowChartProcess" | "FlowChartDecision" | "FlowChartInputOutput" | "FlowChartPredefinedProcess" | "FlowChartInternalStorage" | "FlowChartDocument" | "FlowChartMultidocument" | "FlowChartTerminator" | "FlowChartPreparation" | "FlowChartManualInput" | "FlowChartManualOperation" | "FlowChartConnector" | "FlowChartPunchedCard" | "FlowChartPunchedTape" | "FlowChartSummingJunction" | "FlowChartOr" | "FlowChartCollate" | "FlowChartSort" | "FlowChartExtract" | "FlowChartMerge" | "FlowChartOfflineStorage" | "FlowChartOnlineStorage" | "FlowChartMagneticTape" | "FlowChartMagneticDisk" | "FlowChartMagneticDrum" | "FlowChartDisplay" | "FlowChartDelay" | "FlowChartAlternateProcess" | "FlowChartOffpageConnector" | "ActionButtonBlank" | "ActionButtonHome" | "ActionButtonHelp" | "ActionButtonInformation" | "ActionButtonForwardNext" | "ActionButtonBackPrevious" | "ActionButtonEnd" | "ActionButtonBeginning" | "ActionButtonReturn" | "ActionButtonDocument" | "ActionButtonSound" | "ActionButtonMovie" | "Gear6" | "Gear9" | "Funnel" | "MathPlus" | "MathMinus" | "MathMultiply" | "MathDivide" | "MathEqual" | "MathNotEqual" | "CornerTabs" | "SquareTabs" | "PlaqueTabs" | "ChartX" | "ChartStar" | "ChartPlus", insertShapeOptions?: Word.InsertShapeOptions): Word.Shape;`
#### Parameters

geometricShapeType
"LineInverse" | "Triangle" | "RightTriangle" | "Rectangle" | "Diamond" | "Parallelogram" | "Trapezoid" | "NonIsoscelesTrapezoid" | "Pentagon" | "Hexagon" | "Heptagon" | "Octagon" | "Decagon" | "Dodecagon" | "Star4" | "Star5" | "Star6" | "Star7" | "Star8" | "Star10" | "Star12" | "Star16" | "Star24" | "Star32" | "RoundRectangle" | "Round1Rectangle" | "Round2SameRectangle" | "Round2DiagonalRectangle" | "SnipRoundRectangle" | "Snip1Rectangle" | "Snip2SameRectangle" | "Snip2DiagonalRectangle" | "Plaque" | "Ellipse" | "Teardrop" | "HomePlate" | "Chevron" | "PieWedge" | "Pie" | "BlockArc" | "Donut" | "NoSmoking" | "RightArrow" | "LeftArrow" | "UpArrow" | "DownArrow" | "StripedRightArrow" | "NotchedRightArrow" | "BentUpArrow" | "LeftRightArrow" | "UpDownArrow" | "LeftUpArrow" | "LeftRightUpArrow" | "QuadArrow" | "LeftArrowCallout" | "RightArrowCallout" | "UpArrowCallout" | "DownArrowCallout" | "LeftRightArrowCallout" | "UpDownArrowCallout" | "QuadArrowCallout" | "BentArrow" | "UturnArrow" | "CircularArrow" | "LeftCircularArrow" | "LeftRightCircularArrow" | "CurvedRightArrow" | "CurvedLeftArrow" | "CurvedUpArrow" | "CurvedDownArrow" | "SwooshArrow" | "Cube" | "Can" | "LightningBolt" | "Heart" | "Sun" | "Moon" | "SmileyFace" | "IrregularSeal1" | "IrregularSeal2" | "FoldedCorner" | "Bevel" | "Frame" | "HalfFrame" | "Corner" | "DiagonalStripe" | "Chord" | "Arc" | "LeftBracket" | "RightBracket" | "LeftBrace" | "RightBrace" | "BracketPair" | "BracePair" | "Callout1" | "Callout2" | "Callout3" | "AccentCallout1" | "AccentCallout2" | "AccentCallout3" | "BorderCallout1" | "BorderCallout2" | "BorderCallout3" | "AccentBorderCallout1" | "AccentBorderCallout2" | "AccentBorderCallout3" | "WedgeRectCallout" | "WedgeRRectCallout" | "WedgeEllipseCallout" | "CloudCallout" | "Cloud" | "Ribbon" | "Ribbon2" | "EllipseRibbon" | "EllipseRibbon2" | "LeftRightRibbon" | "VerticalScroll" | "HorizontalScroll" | "Wave" | "DoubleWave" | "Plus" | "FlowChartProcess" | "FlowChartDecision" | "FlowChartInputOutput" | "FlowChartPredefinedProcess" | "FlowChartInternalStorage" | "FlowChartDocument" | "FlowChartMultidocument" | "FlowChartTerminator" | "FlowChartPreparation" | "FlowChartManualInput" | "FlowChartManualOperation" | "FlowChartConnector" | "FlowChartPunchedCard" | "FlowChartPunchedTape" | "FlowChartSummingJunction" | "FlowChartOr" | "FlowChartCollate" | "FlowChartSort" | "FlowChartExtract" | "FlowChartMerge" | "FlowChartOfflineStorage" | "FlowChartOnlineStorage" | "FlowChartMagneticTape" | "FlowChartMagneticDisk" | "FlowChartMagneticDrum" | "FlowChartDisplay" | "FlowChartDelay" | "FlowChartAlternateProcess" | "FlowChartOffpageConnector" | "ActionButtonBlank" | "ActionButtonHome" | "ActionButtonHelp" | "ActionButtonInformation" | "ActionButtonForwardNext" | "ActionButtonBackPrevious" | "ActionButtonEnd" | "ActionButtonBeginning" | "ActionButtonReturn" | "ActionButtonDocument" | "ActionButtonSound" | "ActionButtonMovie" | "Gear6" | "Gear9" | "Funnel" | "MathPlus" | "MathMinus" | "MathMultiply" | "MathDivide" | "MathEqual" | "MathNotEqual" | "CornerTabs" | "SquareTabs" | "PlaqueTabs" | "ChartX" | "ChartStar" | "ChartPlus"

The geometric type of the shape to insert.

insertShapeOptions[Word.InsertShapeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.insertshapeoptions)
Optional. The location and size of the geometric shape. The default location and size is (0, 0, 100, 100).

#### Returns

#### Remarks

[API set: WordApiDesktop 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts HTML into the paragraph at the specified location.

`insertHtml(html: string, insertLocation: Word.InsertLocation.replace | Word.InsertLocation.start | Word.InsertLocation.end | "Replace" | "Start" | "End"): Word.Range;`
#### Parameters

html
string

The HTML to be inserted in the paragraph.

insertLocation
[replace](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-replace-member) | [start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | "Replace" | "Start" | "End"

The value must be `replace`, `start`, or `end`.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Create a proxy object for the paragraphs collection.
    const paragraphs = context.document.body.paragraphs;

    // Queue a command to load the style property for the top 2 paragraphs.
    // We never perform an empty load. We always must request a property.
    paragraphs.load({select: 'style', top: 2} );

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();

    // Queue a command to get the first paragraph.
    const paragraph = paragraphs.items[0];

    // Queue a command to insert HTML content at the end of the first paragraph.
    paragraph.insertHtml('<strong>Inserted HTML.</strong>', Word.InsertLocation.end);

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('Inserted HTML content at the end of the first paragraph.');
});
```

Inserts a picture into the paragraph at the specified location.

`insertInlinePictureFromBase64(base64EncodedImage: string, insertLocation: Word.InsertLocation.replace | Word.InsertLocation.start | Word.InsertLocation.end | "Replace" | "Start" | "End"): Word.InlinePicture;`
#### Parameters

base64EncodedImage
string

The Base64-encoded image to be inserted.

insertLocation
[replace](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-replace-member) | [start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | "Replace" | "Start" | "End"

The value must be `replace`, `start`, or `end`.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Create a proxy object for the paragraphs collection.
    const paragraphs = context.document.body.paragraphs;

    // Queue a command to load the style property for all of the paragraphs.
    paragraphs.load('style');

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();

    // Queue a command to get the first paragraph.
    const paragraph = paragraphs.items[0];

    const b64encodedImg = "iVBORw0KGgoAAAANSUhEUgAAAB4AAAANCAIAAAAxEEnAAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAACFSURBVDhPtY1BEoQwDMP6/0+XgIMTBAeYoTqso9Rkx1zG+tNj1H94jgGzeNSjteO5vtQQuG2seO0av8LzGbe3anzRoJ4ybm/VeKEerAEbAUpW4aWQCmrGFWykRzGBCnYy2ha3oAIq2MloW9yCCqhgJ6NtcQsqoIKdjLbFLaiACnYyf2fODbrjZcXfr2F4AAAAAElFTkSuQmCC";

    // Queue a command to insert a base64 encoded image at the beginning of the first paragraph.
    paragraph.insertInlinePictureFromBase64(b64encodedImg, Word.InsertLocation.start);

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('Added an image to the first paragraph.');
});
```

Inserts OOXML into the paragraph at the specified location.

`insertOoxml(ooxml: string, insertLocation: Word.InsertLocation.replace | Word.InsertLocation.start | Word.InsertLocation.end | "Replace" | "Start" | "End"): Word.Range;`
#### Parameters

ooxml
string

The OOXML to be inserted in the paragraph.

insertLocation
[replace](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-replace-member) | [start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | "Replace" | "Start" | "End"

The value must be `replace`, `start`, or `end`.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts a paragraph at the specified location.

`insertParagraph(paragraphText: string, insertLocation: Word.InsertLocation.before | Word.InsertLocation.after | "Before" | "After"): Word.Paragraph;`
#### Parameters

paragraphText
string

The paragraph text to be inserted.

insertLocation
[before](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-before-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-after-member) | "Before" | "After"

The value must be `before` or `after`.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts a floating picture in front of text with its anchor at the beginning of the paragraph.

`insertPictureFromBase64(base64EncodedImage: string, insertShapeOptions?: Word.InsertShapeOptions): Word.Shape;`
#### Parameters

base64EncodedImage
string

The Base64-encoded image to be inserted.

insertShapeOptions[Word.InsertShapeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.insertshapeoptions)
Optional. The location and size of the picture. The default location is (0, 0) and the default size is the image's original size.

#### Returns

#### Remarks

[API set: WordApiDesktop 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts a table with the specified number of rows and columns.

`insertTable(rowCount: number, columnCount: number, insertLocation: Word.InsertLocation.before | Word.InsertLocation.after | "Before" | "After", values?: string[][]): Word.Table;`
#### Parameters

rowCount
number

The number of rows in the table.

columnCount
number

The number of columns in the table.

insertLocation
[before](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-before-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-after-member) | "Before" | "After"

The value must be `before` or `after`.

values
string[][]

Optional 2D array. Cells are filled if the corresponding strings are specified in the array.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts text into the paragraph at the specified location.

`insertText(text: string, insertLocation: Word.InsertLocation.replace | Word.InsertLocation.start | Word.InsertLocation.end | "Replace" | "Start" | "End"): Word.Range;`
#### Parameters

text
string

Text to be inserted.

insertLocation
[replace](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-replace-member) | [start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | "Replace" | "Start" | "End"

The value must be `replace`, `start`, or `end`.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/insert-in-different-locations.yaml

await Word.run(async (context) => {
  // Replace the last paragraph.
  const range: Word.Range = context.document.body.paragraphs.getLast().insertText("Just replaced the last paragraph!", "Replace");
  range.font.highlightColor = "black";
  range.font.color = "white";

  await context.sync();
});
```

Inserts a floating text box in front of text with its anchor at the beginning of the paragraph.

`insertTextBox(text?: string, insertShapeOptions?: Word.InsertShapeOptions): Word.Shape;`
#### Parameters

text
string

Optional. The text to insert into the text box.

insertShapeOptions[Word.InsertShapeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.insertshapeoptions)
Optional. The location and size of the text box. The default location and size is (0, 0, 100, 100).

#### Returns

#### Remarks

[API set: WordApiDesktop 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/45-shapes/manage-shapes-text-boxes.yaml

await Word.run(async (context) => {
  // Inserts a text box at the beginning of the first paragraph in the header.
  const headerFooterBody: Word.Body = context.document.sections.getFirst().getHeader(Word.HeaderFooterType.primary);
  headerFooterBody.load("paragraphs");
  const firstParagraph: Word.Paragraph = headerFooterBody.paragraphs.getFirst();
  const insertShapeOptions: Word.InsertShapeOptions = {
    top: 0,
    left: 0,
    height: 100,
    width: 100
  };
  const newTextBox: Word.Shape = firstParagraph.insertTextBox("placeholder text", insertShapeOptions);
  newTextBox.select();
  await context.sync();

  console.log("Inserted a text box at the beginning of the first paragraph in the header.");
});
```

Joins a list paragraph with the closest list above or below this paragraph.

`joinList(): void;`
#### Returns

void

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

`load(options?: Word.Interfaces.ParagraphLoadOptions): Word.Paragraph;`
#### Parameters

#### Returns

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

`load(propertyNames?: string | string[]): Word.Paragraph;`
#### Parameters

propertyNames
string | string[]

A comma-delimited string or an array of strings that specify the properties to load.

#### Returns

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

```
load(propertyNamesAndPaths?: {
            select?: string;
            expand?: string;
        }): Word.Paragraph;
```

#### Parameters

propertyNamesAndPaths
{ select?: string; expand?: string; }

`propertyNamesAndPaths.select` is a comma-delimited string that specifies the properties to load, and `propertyNamesAndPaths.expand` is a comma-delimited string that specifies the navigation properties to load.

#### Returns

Returns a `Paragraph` object that represents the next paragraph.

`next(count: number): Word.Paragraph;`
#### Parameters

count
number

Optional. The number of paragraphs to move forward.

#### Returns

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Applies the next heading level style (Heading 1 through Heading 8) to the paragraph.

`outlineDemote(): void;`
#### Returns

void

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Demotes the paragraph to body text by applying the Normal style.

`outlineDemoteToBody(): void;`
#### Returns

void

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Applies the previous heading level style (Heading 1 through Heading 8) to the paragraph.

`outlinePromote(): void;`
#### Returns

void

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Returns the previous paragraph as a `Paragraph` object.

`previous(count: number): Word.Paragraph;`
#### Parameters

count
number

Optional. The number of paragraphs to move backward.

#### Returns

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Removes manual paragraph formatting (formatting not applied using a style).

`reset(): void;`
#### Returns

void

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Resets the paragraph that uses custom list levels to the original level settings.

`resetAdvanceTo(): void;`
#### Returns

void

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Performs a search with the specified search options on the scope of the `Paragraph` object. The search results are a collection of `Range` objects.

```
search(searchText: string, searchOptions?: Word.SearchOptions | {
            ignorePunct?: boolean;
            ignoreSpace?: boolean;
            matchCase?: boolean;
            matchPrefix?: boolean;
            matchSuffix?: boolean;
            matchWholeWord?: boolean;
            matchWildcards?: boolean;
        }): Word.RangeCollection;
```

#### Parameters

searchText
string

The search text.

searchOptions
[Word.SearchOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.searchoptions) | { ignorePunct?: boolean; ignoreSpace?: boolean; matchCase?: boolean; matchPrefix?: boolean; matchSuffix?: boolean; matchWholeWord?: boolean; matchWildcards?: boolean; }

Optional. Options for the search.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Selects and navigates the Word UI to the paragraph.

`select(selectionMode?: Word.SelectionMode): void;`
#### Parameters

selectionMode[Word.SelectionMode](https://learn.microsoft.com/en-us/javascript/api/word/word.selectionmode)
Optional. The selection mode must be `select`, `start`, or `end`. `select` is the default.

#### Returns

void

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/35-ranges/scroll-to-range.yaml

await Word.run(async (context) => {
  // If select is called with no parameters, it selects the object.
  context.document.body.paragraphs.getLast().select();

  await context.sync();
});

...

await Word.run(async (context) => {
  // Select can be at the start or end of a range; this by definition moves the insertion point without selecting the range.
  context.document.body.paragraphs.getLast().select(Word.SelectionMode.end);

  await context.sync();
});
```

Selects and navigates the Word UI to the paragraph.

`select(selectionMode?: "Select" | "Start" | "End"): void;`
#### Parameters

selectionMode
"Select" | "Start" | "End"

Optional. The selection mode must be `select`, `start`, or `end`. `select` is the default.

#### Returns

void

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Separates a list into two separate lists. For numbered lists, the new list restarts numbering at the starting number, usually 1.

`separateList(): void;`
#### Returns

void

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Sets multiple properties of an object at the same time. You can pass either a plain object with the appropriate properties, or another API object of the same type.

`set(properties: Interfaces.ParagraphUpdateData, options?: OfficeExtension.UpdateOptions): void;`
#### Parameters

properties[Word.Interfaces.ParagraphUpdateData](https://learn.microsoft.com/en-us/javascript/api/word/word.interfaces.paragraphupdatedata)
A JavaScript object with properties that are structured isomorphically to the properties of the object on which the method is called.

#### Returns

void

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/90-scenarios/multiple-property-set.yaml

await Word.run(async (context) => {
  const paragraph: Word.Paragraph = context.document.body.paragraphs.getFirst();
  paragraph.set({
    leftIndent: 30,
    font: {
      bold: true,
      color: "red"
    }
  });

  await context.sync();
});

...

await Word.run(async (context) => {
  const firstParagraph: Word.Paragraph = context.document.body.paragraphs.getFirst();
  const secondParagraph: Word.Paragraph = firstParagraph.getNext();
  firstParagraph.load("text, font/color, font/bold, leftIndent");

  await context.sync();

  secondParagraph.set(firstParagraph);

  await context.sync();
});
```

Sets multiple properties on the object at the same time, based on an existing loaded object.

`set(properties: Word.Paragraph): void;`
#### Parameters

#### Returns

void

Splits the paragraph into child ranges by using delimiters.

`split(delimiters: string[], trimDelimiters?: boolean, trimSpacing?: boolean): Word.RangeCollection;`
#### Parameters

delimiters
string[]

The delimiters as an array of strings.

trimDelimiters
boolean

Optional. Indicates whether to trim delimiters from the ranges in the range collection. Default is `false` which indicates that the delimiters are included in the ranges returned in the range collection.

trimSpacing
boolean

Optional. Indicates whether to trim spacing characters (spaces, tabs, column breaks, and paragraph end marks) from the start and end of the ranges returned in the range collection. Default is `false` which indicates that spacing characters at the start and end of the ranges are included in the range collection.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/35-ranges/split-words-of-first-paragraph.yaml

await Word.run(async (context) => {
  const paragraph: Word.Paragraph = context.document.body.paragraphs.getFirst();
  const words = paragraph.split([" "], true /* trimDelimiters*/, true /* trimSpaces */);
  words.load("text");

  await context.sync();

  for (let i = 0; i < words.items.length; i++) {
    if (i >= 1) {
      words.items[i - 1].font.highlightColor = "#FFFFFF";
    }
    words.items[i].font.highlightColor = "#FFFF00";

    await context.sync();
    await pause(200);
  }
});
```

Starts a new list with this paragraph. Fails if the paragraph is already a list item.

`startNewList(): Word.List;`
#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/20-lists/insert-list.yaml

// This example starts a new list with the second paragraph.
await Word.run(async (context) => {
  const paragraphs: Word.ParagraphCollection = context.document.body.paragraphs;
  paragraphs.load("$none");

  await context.sync();

  // Start new list using the second paragraph.
  const list: Word.List = paragraphs.items[1].startNewList();
  list.load("$none");

  await context.sync();

  // To add new items to the list, use Start or End on the insertLocation parameter.
  list.insertParagraph("New list item at the start of the list", "Start");
  const paragraph: Word.Paragraph = list.insertParagraph("New list item at the end of the list (set to list level 5)", "End");

  // Set up list level for the list item.
  paragraph.listItem.level = 4;

  // To add paragraphs outside the list, use Before or After.
  list.insertParagraph("New paragraph goes after (not part of the list)", "After");

  await context.sync();
});
```

Sets a hanging indent to a specified number of tab stops.

`tabHangingIndent(count: number): void;`
#### Parameters

count
number

The number of tab stops for the hanging indent.

#### Returns

void

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Sets the left indent for the paragraph to a specified number of tab stops.

`tabIndent(count: number): void;`
#### Parameters

count
number

The number of tab stops for the left indent.

#### Returns

void

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Overrides the JavaScript `toJSON()` method in order to provide more useful output when an API object is passed to `JSON.stringify()`. (`JSON.stringify`, in turn, calls the `toJSON` method of the object that's passed to it.) Whereas the original `Word.Paragraph` object is an API object, the `toJSON` method returns a plain JavaScript object (typed as `Word.Interfaces.ParagraphData`) that contains shallow copies of any loaded child properties from the original object.

`toJSON(): Word.Interfaces.ParagraphData;`
#### Returns

Track the object for automatic adjustment based on surrounding changes in the document. This call is a shorthand for [context.trackedObjects.add(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). If you're using this object across `.sync` calls and outside the sequential execution of a ".run" batch, and get an "InvalidObjectPath" error when setting a property or invoking a method on the object, you need to add the object to the tracked object collection when the object was first created. If this object is part of a collection, you should also track the parent collection.

`track(): Word.Paragraph;`
#### Returns

Release the memory associated with this object, if it has previously been tracked. This call is shorthand for [context.trackedObjects.remove(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). Having many tracked objects slows down the host application, so please remember to free any objects you add, once you're done using them. You'll need to call `context.sync()` before the memory release takes effect.

`untrack(): Word.Paragraph;`
#### Returns

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Occurs when new comments are added.

`readonly onCommentAdded: OfficeExtension.EventHandlers<Word.CommentEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Occurs when a comment or its reply is changed.

`readonly onCommentChanged: OfficeExtension.EventHandlers<Word.CommentEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Occurs when comments are deleted.

`readonly onCommentDeleted: OfficeExtension.EventHandlers<Word.CommentEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Occurs when a comment is deselected.

`readonly onCommentDeselected: OfficeExtension.EventHandlers<Word.CommentEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Occurs when a comment is selected.

`readonly onCommentSelected: OfficeExtension.EventHandlers<Word.CommentEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)




# SOURCE: https://learn.microsoft.com/en-us/javascript/api/word/word.table
---
Title: Word.Table class - Office Add-ins

URL Source: https://learn.microsoft.com/en-us/javascript/api/word/word.table

Markdown Content:
Represents a table in a Word document.

Extends

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

*   [Word.Body](https://learn.microsoft.com/en-us/javascript/api/word/word.body): [insertTable](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-inserttable-member(1))
*   [Word.ContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol): [insertTable](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-inserttable-member(1)), [parentTable](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-parenttable-member), [parentTableOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-parenttableornullobject-member)
*   [Word.Field](https://learn.microsoft.com/en-us/javascript/api/word/word.field): [parentTable](https://learn.microsoft.com/en-us/javascript/api/word/word.field#word-word-field-parenttable-member), [parentTableOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.field#word-word-field-parenttableornullobject-member)
*   [Word.InlinePicture](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture): [parentTable](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-parenttable-member), [parentTableOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-parenttableornullobject-member)
*   [Word.Paragraph](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph): [insertTable](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-inserttable-member(1)), [parentTable](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-parenttable-member), [parentTableOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-parenttableornullobject-member)
*   [Word.Range](https://learn.microsoft.com/en-us/javascript/api/word/word.range): [insertTable](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-inserttable-member(1)), [parentTable](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-parenttable-member), [parentTableOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-parenttableornullobject-member)
*   [Word.Selection](https://learn.microsoft.com/en-us/javascript/api/word/word.selection): [convertToTable](https://learn.microsoft.com/en-us/javascript/api/word/word.selection#word-word-selection-converttotable-member(1))
*   [Word.TableCell](https://learn.microsoft.com/en-us/javascript/api/word/word.tablecell): [parentTable](https://learn.microsoft.com/en-us/javascript/api/word/word.tablecell#word-word-tablecell-parenttable-member)
*   [Word.TableCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tablecollection): [getFirst](https://learn.microsoft.com/en-us/javascript/api/word/word.tablecollection#word-word-tablecollection-getfirst-member(1)), [getFirstOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.tablecollection#word-word-tablecollection-getfirstornullobject-member(1)), [items](https://learn.microsoft.com/en-us/javascript/api/word/word.tablecollection#word-word-tablecollection-items-member)
*   [Word.TableRow](https://learn.microsoft.com/en-us/javascript/api/word/word.tablerow): [parentTable](https://learn.microsoft.com/en-us/javascript/api/word/word.tablerow#word-word-tablerow-parenttable-member)

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/40-tables/table-cell-access.yaml

await Word.run(async (context) => {
  // Use a two-dimensional array to hold the initial table values.
  const data = [
    ["Tokyo", "Beijing", "Seattle"],
    ["Apple", "Orange", "Pineapple"]
  ];
  const table: Word.Table = context.document.body.insertTable(2, 3, "Start", data);
  table.styleBuiltIn = Word.BuiltInStyleName.gridTable5Dark_Accent2;
  table.styleFirstColumn = false;

  await context.sync();
});
```

[alignment](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-alignment-member)Specifies the alignment of the table against the page column. The value can be `left`, `centered`, or `right`.
[columns](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-columns-member)Returns the `TableColumnCollection` object that represents the columns in the table.
[context](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-context-member)The request context associated with the object. This connects the add-in's process to the Office host application's process.
[description](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-description-member)Specifies the description of the table.
[endnotes](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-endnotes-member)Gets the collection of endnotes in the table.
[fields](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-fields-member)Gets the collection of `Field` objects in the table.
[font](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-font-member)Gets the font. Use this to get and set font name, size, color, and other properties.
[footnotes](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-footnotes-member)Gets the collection of footnotes in the table.
[header Row Count](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-headerrowcount-member)Specifies the number of header rows.
[horizontal Alignment](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-horizontalalignment-member)Specifies the horizontal alignment of every cell in the table. The value can be `left`, `centered`, `right`, or `justified`.
[is Uniform](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-isuniform-member)Indicates whether all of the table rows are uniform.
[nesting Level](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-nestinglevel-member)Gets the nesting level of the table. Top-level tables have level 1.
[parent Body](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-parentbody-member)Gets the parent body of the table.
[parent Content Control](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-parentcontentcontrol-member)Gets the content control that contains the table. Throws an `ItemNotFound` error if there isn't a parent content control.
[parent Content Control OrNull Object](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-parentcontentcontrolornullobject-member)Gets the content control that contains the table. If there isn't a parent content control, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[parent Table](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-parenttable-member)Gets the table that contains this table. Throws an `ItemNotFound` error if it isn't contained in a table.
[parent Table Cell](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-parenttablecell-member)Gets the table cell that contains this table. Throws an `ItemNotFound` error if it isn't contained in a table cell.
[parent Table Cell OrNull Object](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-parenttablecellornullobject-member)Gets the table cell that contains this table. If it isn't contained in a table cell, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[parent Table OrNull Object](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-parenttableornullobject-member)Gets the table that contains this table. If it isn't contained in a table, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[row Count](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-rowcount-member)Gets the number of rows in the table.
[rows](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-rows-member)Gets all of the table rows.
[shading](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-shading-member)Returns the `ShadingUniversal` object that represents the shading of the table.
[shading Color](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-shadingcolor-member)Specifies the shading color. Color is specified in "#RRGGBB" format or by using the color name.
[style](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-style-member)Specifies the style name for the table. Use this property for custom styles and localized style names. To use the built-in styles that are portable between locales, see the "styleBuiltIn" property.
[style Banded Columns](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-stylebandedcolumns-member)Specifies whether the table has banded columns.
[style Banded Rows](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-stylebandedrows-member)Specifies whether the table has banded rows.
[style Built In](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-stylebuiltin-member)Specifies the built-in style name for the table. Use this property for built-in styles that are portable between locales. To use custom styles or localized style names, see the "style" property.
[style First Column](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-stylefirstcolumn-member)Specifies whether the table has a first column with a special style.
[style Last Column](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-stylelastcolumn-member)Specifies whether the table has a last column with a special style.
[style Total Row](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-styletotalrow-member)Specifies whether the table has a total (last) row with a special style.
[tables](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-tables-member)Gets the child tables nested one level deeper.
[title](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-title-member)Specifies the title of the table.
[values](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-values-member)Specifies the text values in the table, as a 2D JavaScript array.
[vertical Alignment](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-verticalalignment-member)Specifies the vertical alignment of every cell in the table. The value can be `top`, `center`, or `bottom`.
[width](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-width-member)Specifies the width of the table in points.

[add Columns(insert Location, column Count, values)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-addcolumns-member(1))Adds columns to the start or end of the table, using the first or last existing column as a template. This is applicable to uniform tables. The string values, if specified, are set in the newly inserted rows.
[add Rows(insert Location, row Count, values)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-addrows-member(1))Adds rows to the start or end of the table, using the first or last existing row as a template. The string values, if specified, are set in the newly inserted rows.
[apply Style Direct Formatting(style Name)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-applystyledirectformatting-member(1))Applies the specified style but maintains any formatting that a user directly applies.
[auto Fit Behavior(behavior)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-autofitbehavior-member(1))Determines how Microsoft Word resizes a table when the AutoFit feature is used.
[auto Fit Behavior(behavior)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-autofitbehavior-member(2))Determines how Microsoft Word resizes a table when the AutoFit feature is used.
[auto Fit Window()](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-autofitwindow-member(1))Autofits the table columns to the width of the window.
[auto Format(options)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-autoformat-member(1))Applies a predefined look to a table.
[clear()](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-clear-member(1))Clears the contents of the table.
[convert ToText(options)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-converttotext-member(1))Converts a table to text.
[delete()](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-delete-member(1))Deletes the entire table.
[delete Columns(column Index, column Count)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-deletecolumns-member(1))Deletes specific columns. This is applicable to uniform tables.
[delete Rows(row Index, row Count)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-deleterows-member(1))Deletes specific rows.
[distribute Columns()](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-distributecolumns-member(1))Distributes the column widths evenly. This is applicable to uniform tables.
[get Border(border Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-getborder-member(1))Gets the border style for the specified border.
[get Border(border Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-getborder-member(2))Gets the border style for the specified border.
[get Cell(row Index, cell Index)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-getcell-member(1))Gets the table cell at a specified row and column. Throws an `ItemNotFound` error if the specified table cell doesn't exist.
[get Cell OrNull Object(row Index, cell Index)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-getcellornullobject-member(1))Gets the table cell at a specified row and column. If the specified table cell doesn't exist, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[get Cell Padding(cell Padding Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-getcellpadding-member(1))Gets cell padding in points.
[get Cell Padding(cell Padding Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-getcellpadding-member(2))Gets cell padding in points.
[get Next()](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-getnext-member(1))Gets the next table. Throws an `ItemNotFound` error if this table is the last one.
[get Next OrNull Object()](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-getnextornullobject-member(1))Gets the next table. If this table is the last one, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[get Paragraph After()](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-getparagraphafter-member(1))Gets the paragraph after the table. Throws an `ItemNotFound` error if there isn't a paragraph after the table.
[get Paragraph After OrNull Object()](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-getparagraphafterornullobject-member(1))Gets the paragraph after the table. If there isn't a paragraph after the table, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[get Paragraph Before()](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-getparagraphbefore-member(1))Gets the paragraph before the table. Throws an `ItemNotFound` error if there isn't a paragraph before the table.
[get Paragraph Before OrNull Object()](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-getparagraphbeforeornullobject-member(1))Gets the paragraph before the table. If there isn't a paragraph before the table, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[get Range(range Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-getrange-member(1))Gets the range that contains this table, or the range at the start or end of the table.
[insert Content Control()](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-insertcontentcontrol-member(1))Inserts a content control on the table.
[insert Paragraph(paragraph Text, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-insertparagraph-member(1))Inserts a paragraph at the specified location.
[insert Table(row Count, column Count, insert Location, values)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-inserttable-member(1))Inserts a table with the specified number of rows and columns.
[load(options)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-load-member(1))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[load(property Names)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-load-member(2))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[load(property Names And Paths)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-load-member(3))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[merge Cells(top Row, first Cell, bottom Row, last Cell)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-mergecells-member(1))Merges the cells bounded inclusively by a first and last cell.
[reapply Auto Format()](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-reapplyautoformat-member(1))Updates the table with the characteristics of the predefined table format set when the `autoFormat` method was called. The default predefined format is [TableFormatType.none](https://learn.microsoft.com/en-us/javascript/api/word/word.tableformattype).
[search(search Text, search Options)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-search-member(1))Performs a search with the specified search options on the scope of the `Table` object. The search results are a collection of `Range` objects.
[select(selection Mode)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-select-member(1))Selects the table, or the position at the start or end of the table, and navigates the Word UI to it.
[select(selection Mode)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-select-member(2))Selects the table, or the position at the start or end of the table, and navigates the Word UI to it.
[set(properties, options)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-set-member(1))Sets multiple properties of an object at the same time. You can pass either a plain object with the appropriate properties, or another API object of the same type.
[set(properties)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-set-member(2))Sets multiple properties on the object at the same time, based on an existing loaded object.
[set Cell Padding(cell Padding Location, cell Padding)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-setcellpadding-member(1))Sets cell padding in points.
[set Cell Padding(cell Padding Location, cell Padding)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-setcellpadding-member(2))Sets cell padding in points.
[sort(options)](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-sort-member(1))Sorts the specified table.
[toJSON()](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-tojson-member(1))Overrides the JavaScript `toJSON()` method in order to provide more useful output when an API object is passed to `JSON.stringify()`. (`JSON.stringify`, in turn, calls the `toJSON` method of the object that's passed to it.) Whereas the original `Word.Table` object is an API object, the `toJSON` method returns a plain JavaScript object (typed as `Word.Interfaces.TableData`) that contains shallow copies of any loaded child properties from the original object.
[track()](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-track-member(1))Track the object for automatic adjustment based on surrounding changes in the document. This call is a shorthand for [context.trackedObjects.add(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). If you're using this object across `.sync` calls and outside the sequential execution of a ".run" batch, and get an "InvalidObjectPath" error when setting a property or invoking a method on the object, you need to add the object to the tracked object collection when the object was first created. If this object is part of a collection, you should also track the parent collection.
[untrack()](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-untrack-member(1))Release the memory associated with this object, if it has previously been tracked. This call is shorthand for [context.trackedObjects.remove(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). Having many tracked objects slows down the host application, so please remember to free any objects you add, once you're done using them. You'll need to call `context.sync()` before the memory release takes effect.

Specifies the alignment of the table against the page column. The value can be `left`, `centered`, or `right`.

`alignment: Word.Alignment | "Mixed" | "Unknown" | "Left" | "Centered" | "Right" | "Justified";`
#### Property Value

[Word.Alignment](https://learn.microsoft.com/en-us/javascript/api/word/word.alignment) | "Mixed" | "Unknown" | "Left" | "Centered" | "Right" | "Justified"

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/40-tables/manage-formatting.yaml

// Gets alignment details about the first table in the document.
await Word.run(async (context) => {
  const firstTable: Word.Table = context.document.body.tables.getFirst();
  firstTable.load(["alignment", "horizontalAlignment", "verticalAlignment"]);
  await context.sync();

  console.log(
    `Details about the alignment of the first table:`,
    `- Alignment of the table within the containing page column: ${firstTable.alignment}`,
    `- Horizontal alignment of every cell in the table: ${firstTable.horizontalAlignment}`,
    `- Vertical alignment of every cell in the table: ${firstTable.verticalAlignment}`,
  );
});
```

Returns the `TableColumnCollection` object that represents the columns in the table.

`readonly columns: Word.TableColumnCollection;`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

The request context associated with the object. This connects the add-in's process to the Office host application's process.

`context: RequestContext;`
#### Property Value

Gets the collection of endnotes in the table.

`readonly endnotes: Word.NoteItemCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of `Field` objects in the table.

`readonly fields: Word.FieldCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the font. Use this to get and set font name, size, color, and other properties.

`readonly font: Word.Font;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of footnotes in the table.

`readonly footnotes: Word.NoteItemCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the number of header rows.

`headerRowCount: number;`
#### Property Value

number

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the horizontal alignment of every cell in the table. The value can be `left`, `centered`, `right`, or `justified`.

`horizontalAlignment: Word.Alignment | "Mixed" | "Unknown" | "Left" | "Centered" | "Right" | "Justified";`
#### Property Value

[Word.Alignment](https://learn.microsoft.com/en-us/javascript/api/word/word.alignment) | "Mixed" | "Unknown" | "Left" | "Centered" | "Right" | "Justified"

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/40-tables/manage-formatting.yaml

// Gets alignment details about the first table in the document.
await Word.run(async (context) => {
  const firstTable: Word.Table = context.document.body.tables.getFirst();
  firstTable.load(["alignment", "horizontalAlignment", "verticalAlignment"]);
  await context.sync();

  console.log(
    `Details about the alignment of the first table:`,
    `- Alignment of the table within the containing page column: ${firstTable.alignment}`,
    `- Horizontal alignment of every cell in the table: ${firstTable.horizontalAlignment}`,
    `- Vertical alignment of every cell in the table: ${firstTable.verticalAlignment}`,
  );
});
```

Indicates whether all of the table rows are uniform.

`readonly isUniform: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the nesting level of the table. Top-level tables have level 1.

`readonly nestingLevel: number;`
#### Property Value

number

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the parent body of the table.

`readonly parentBody: Word.Body;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the content control that contains the table. Throws an `ItemNotFound` error if there isn't a parent content control.

`readonly parentContentControl: Word.ContentControl;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the content control that contains the table. If there isn't a parent content control, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`readonly parentContentControlOrNullObject: Word.ContentControl;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table that contains this table. Throws an `ItemNotFound` error if it isn't contained in a table.

`readonly parentTable: Word.Table;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table cell that contains this table. Throws an `ItemNotFound` error if it isn't contained in a table cell.

`readonly parentTableCell: Word.TableCell;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table cell that contains this table. If it isn't contained in a table cell, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`readonly parentTableCellOrNullObject: Word.TableCell;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table that contains this table. If it isn't contained in a table, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`readonly parentTableOrNullObject: Word.Table;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the number of rows in the table.

`readonly rowCount: number;`
#### Property Value

number

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets all of the table rows.

`readonly rows: Word.TableRowCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/40-tables/manage-formatting.yaml

// Gets content alignment details about the first row of the first table in the document.
await Word.run(async (context) => {
  const firstTable: Word.Table = context.document.body.tables.getFirst();
  const firstTableRow: Word.TableRow = firstTable.rows.getFirst();
  firstTableRow.load(["horizontalAlignment", "verticalAlignment"]);
  await context.sync();

  console.log(
    `Details about the alignment of the first table's first row:`,
    `- Horizontal alignment of every cell in the row: ${firstTableRow.horizontalAlignment}`,
    `- Vertical alignment of every cell in the row: ${firstTableRow.verticalAlignment}`,
  );
});
```

Returns the `ShadingUniversal` object that represents the shading of the table.

`readonly shading: Word.ShadingUniversal;`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the shading color. Color is specified in "#RRGGBB" format or by using the color name.

`shadingColor: string;`
#### Property Value

string

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the style name for the table. Use this property for custom styles and localized style names. To use the built-in styles that are portable between locales, see the "styleBuiltIn" property.

`style: string;`
#### Property Value

string

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies whether the table has banded columns.

`styleBandedColumns: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies whether the table has banded rows.

`styleBandedRows: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the built-in style name for the table. Use this property for built-in styles that are portable between locales. To use custom styles or localized style names, see the "style" property.

`styleBuiltIn: Word.BuiltInStyleName | "Other" | "Normal" | "Heading1" | "Heading2" | "Heading3" | "Heading4" | "Heading5" | "Heading6" | "Heading7" | "Heading8" | "Heading9" | "Toc1" | "Toc2" | "Toc3" | "Toc4" | "Toc5" | "Toc6" | "Toc7" | "Toc8" | "Toc9" | "FootnoteText" | "Header" | "Footer" | "Caption" | "FootnoteReference" | "EndnoteReference" | "EndnoteText" | "Title" | "Subtitle" | "Hyperlink" | "Strong" | "Emphasis" | "NoSpacing" | "ListParagraph" | "Quote" | "IntenseQuote" | "SubtleEmphasis" | "IntenseEmphasis" | "SubtleReference" | "IntenseReference" | "BookTitle" | "Bibliography" | "TocHeading" | "TableGrid" | "PlainTable1" | "PlainTable2" | "PlainTable3" | "PlainTable4" | "PlainTable5" | "TableGridLight" | "GridTable1Light" | "GridTable1Light_Accent1" | "GridTable1Light_Accent2" | "GridTable1Light_Accent3" | "GridTable1Light_Accent4" | "GridTable1Light_Accent5" | "GridTable1Light_Accent6" | "GridTable2" | "GridTable2_Accent1" | "GridTable2_Accent2" | "GridTable2_Accent3" | "GridTable2_Accent4" | "GridTable2_Accent5" | "GridTable2_Accent6" | "GridTable3" | "GridTable3_Accent1" | "GridTable3_Accent2" | "GridTable3_Accent3" | "GridTable3_Accent4" | "GridTable3_Accent5" | "GridTable3_Accent6" | "GridTable4" | "GridTable4_Accent1" | "GridTable4_Accent2" | "GridTable4_Accent3" | "GridTable4_Accent4" | "GridTable4_Accent5" | "GridTable4_Accent6" | "GridTable5Dark" | "GridTable5Dark_Accent1" | "GridTable5Dark_Accent2" | "GridTable5Dark_Accent3" | "GridTable5Dark_Accent4" | "GridTable5Dark_Accent5" | "GridTable5Dark_Accent6" | "GridTable6Colorful" | "GridTable6Colorful_Accent1" | "GridTable6Colorful_Accent2" | "GridTable6Colorful_Accent3" | "GridTable6Colorful_Accent4" | "GridTable6Colorful_Accent5" | "GridTable6Colorful_Accent6" | "GridTable7Colorful" | "GridTable7Colorful_Accent1" | "GridTable7Colorful_Accent2" | "GridTable7Colorful_Accent3" | "GridTable7Colorful_Accent4" | "GridTable7Colorful_Accent5" | "GridTable7Colorful_Accent6" | "ListTable1Light" | "ListTable1Light_Accent1" | "ListTable1Light_Accent2" | "ListTable1Light_Accent3" | "ListTable1Light_Accent4" | "ListTable1Light_Accent5" | "ListTable1Light_Accent6" | "ListTable2" | "ListTable2_Accent1" | "ListTable2_Accent2" | "ListTable2_Accent3" | "ListTable2_Accent4" | "ListTable2_Accent5" | "ListTable2_Accent6" | "ListTable3" | "ListTable3_Accent1" | "ListTable3_Accent2" | "ListTable3_Accent3" | "ListTable3_Accent4" | "ListTable3_Accent5" | "ListTable3_Accent6" | "ListTable4" | "ListTable4_Accent1" | "ListTable4_Accent2" | "ListTable4_Accent3" | "ListTable4_Accent4" | "ListTable4_Accent5" | "ListTable4_Accent6" | "ListTable5Dark" | "ListTable5Dark_Accent1" | "ListTable5Dark_Accent2" | "ListTable5Dark_Accent3" | "ListTable5Dark_Accent4" | "ListTable5Dark_Accent5" | "ListTable5Dark_Accent6" | "ListTable6Colorful" | "ListTable6Colorful_Accent1" | "ListTable6Colorful_Accent2" | "ListTable6Colorful_Accent3" | "ListTable6Colorful_Accent4" | "ListTable6Colorful_Accent5" | "ListTable6Colorful_Accent6" | "ListTable7Colorful" | "ListTable7Colorful_Accent1" | "ListTable7Colorful_Accent2" | "ListTable7Colorful_Accent3" | "ListTable7Colorful_Accent4" | "ListTable7Colorful_Accent5" | "ListTable7Colorful_Accent6";`
#### Property Value

[Word.BuiltInStyleName](https://learn.microsoft.com/en-us/javascript/api/word/word.builtinstylename) | "Other" | "Normal" | "Heading1" | "Heading2" | "Heading3" | "Heading4" | "Heading5" | "Heading6" | "Heading7" | "Heading8" | "Heading9" | "Toc1" | "Toc2" | "Toc3" | "Toc4" | "Toc5" | "Toc6" | "Toc7" | "Toc8" | "Toc9" | "FootnoteText" | "Header" | "Footer" | "Caption" | "FootnoteReference" | "EndnoteReference" | "EndnoteText" | "Title" | "Subtitle" | "Hyperlink" | "Strong" | "Emphasis" | "NoSpacing" | "ListParagraph" | "Quote" | "IntenseQuote" | "SubtleEmphasis" | "IntenseEmphasis" | "SubtleReference" | "IntenseReference" | "BookTitle" | "Bibliography" | "TocHeading" | "TableGrid" | "PlainTable1" | "PlainTable2" | "PlainTable3" | "PlainTable4" | "PlainTable5" | "TableGridLight" | "GridTable1Light" | "GridTable1Light_Accent1" | "GridTable1Light_Accent2" | "GridTable1Light_Accent3" | "GridTable1Light_Accent4" | "GridTable1Light_Accent5" | "GridTable1Light_Accent6" | "GridTable2" | "GridTable2_Accent1" | "GridTable2_Accent2" | "GridTable2_Accent3" | "GridTable2_Accent4" | "GridTable2_Accent5" | "GridTable2_Accent6" | "GridTable3" | "GridTable3_Accent1" | "GridTable3_Accent2" | "GridTable3_Accent3" | "GridTable3_Accent4" | "GridTable3_Accent5" | "GridTable3_Accent6" | "GridTable4" | "GridTable4_Accent1" | "GridTable4_Accent2" | "GridTable4_Accent3" | "GridTable4_Accent4" | "GridTable4_Accent5" | "GridTable4_Accent6" | "GridTable5Dark" | "GridTable5Dark_Accent1" | "GridTable5Dark_Accent2" | "GridTable5Dark_Accent3" | "GridTable5Dark_Accent4" | "GridTable5Dark_Accent5" | "GridTable5Dark_Accent6" | "GridTable6Colorful" | "GridTable6Colorful_Accent1" | "GridTable6Colorful_Accent2" | "GridTable6Colorful_Accent3" | "GridTable6Colorful_Accent4" | "GridTable6Colorful_Accent5" | "GridTable6Colorful_Accent6" | "GridTable7Colorful" | "GridTable7Colorful_Accent1" | "GridTable7Colorful_Accent2" | "GridTable7Colorful_Accent3" | "GridTable7Colorful_Accent4" | "GridTable7Colorful_Accent5" | "GridTable7Colorful_Accent6" | "ListTable1Light" | "ListTable1Light_Accent1" | "ListTable1Light_Accent2" | "ListTable1Light_Accent3" | "ListTable1Light_Accent4" | "ListTable1Light_Accent5" | "ListTable1Light_Accent6" | "ListTable2" | "ListTable2_Accent1" | "ListTable2_Accent2" | "ListTable2_Accent3" | "ListTable2_Accent4" | "ListTable2_Accent5" | "ListTable2_Accent6" | "ListTable3" | "ListTable3_Accent1" | "ListTable3_Accent2" | "ListTable3_Accent3" | "ListTable3_Accent4" | "ListTable3_Accent5" | "ListTable3_Accent6" | "ListTable4" | "ListTable4_Accent1" | "ListTable4_Accent2" | "ListTable4_Accent3" | "ListTable4_Accent4" | "ListTable4_Accent5" | "ListTable4_Accent6" | "ListTable5Dark" | "ListTable5Dark_Accent1" | "ListTable5Dark_Accent2" | "ListTable5Dark_Accent3" | "ListTable5Dark_Accent4" | "ListTable5Dark_Accent5" | "ListTable5Dark_Accent6" | "ListTable6Colorful" | "ListTable6Colorful_Accent1" | "ListTable6Colorful_Accent2" | "ListTable6Colorful_Accent3" | "ListTable6Colorful_Accent4" | "ListTable6Colorful_Accent5" | "ListTable6Colorful_Accent6" | "ListTable7Colorful" | "ListTable7Colorful_Accent1" | "ListTable7Colorful_Accent2" | "ListTable7Colorful_Accent3" | "ListTable7Colorful_Accent4" | "ListTable7Colorful_Accent5" | "ListTable7Colorful_Accent6"

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies whether the table has a first column with a special style.

`styleFirstColumn: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies whether the table has a last column with a special style.

`styleLastColumn: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies whether the table has a total (last) row with a special style.

`styleTotalRow: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the child tables nested one level deeper.

`readonly tables: Word.TableCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the text values in the table, as a 2D JavaScript array.

`values: string[][];`
#### Property Value

string[][]

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the vertical alignment of every cell in the table. The value can be `top`, `center`, or `bottom`.

`verticalAlignment: Word.VerticalAlignment | "Mixed" | "Top" | "Center" | "Bottom";`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/40-tables/manage-formatting.yaml

// Gets alignment details about the first table in the document.
await Word.run(async (context) => {
  const firstTable: Word.Table = context.document.body.tables.getFirst();
  firstTable.load(["alignment", "horizontalAlignment", "verticalAlignment"]);
  await context.sync();

  console.log(
    `Details about the alignment of the first table:`,
    `- Alignment of the table within the containing page column: ${firstTable.alignment}`,
    `- Horizontal alignment of every cell in the table: ${firstTable.horizontalAlignment}`,
    `- Vertical alignment of every cell in the table: ${firstTable.verticalAlignment}`,
  );
});
```

Specifies the width of the table in points.

`width: number;`
#### Property Value

number

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Adds columns to the start or end of the table, using the first or last existing column as a template. This is applicable to uniform tables. The string values, if specified, are set in the newly inserted rows.

`addColumns(insertLocation: Word.InsertLocation.start | Word.InsertLocation.end | "Start" | "End", columnCount: number, values?: string[][]): void;`
#### Parameters

insertLocation
[start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | "Start" | "End"

It must be `start` or `end`, corresponding to the appropriate side of the table.

columnCount
number

Number of columns to add.

values
string[][]

Optional 2D array. Cells are filled if the corresponding strings are specified in the array.

#### Returns

void

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Adds rows to the start or end of the table, using the first or last existing row as a template. The string values, if specified, are set in the newly inserted rows.

`addRows(insertLocation: Word.InsertLocation.start | Word.InsertLocation.end | "Start" | "End", rowCount: number, values?: string[][]): Word.TableRowCollection;`
#### Parameters

insertLocation
[start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | "Start" | "End"

It must be `start` or `end`.

rowCount
number

Number of rows to add.

values
string[][]

Optional 2D array. Cells are filled if the corresponding strings are specified in the array.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Applies the specified style but maintains any formatting that a user directly applies.

`applyStyleDirectFormatting(styleName: string): void;`
#### Parameters

styleName
string

The name of the style to apply.

#### Returns

void

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Determines how Microsoft Word resizes a table when the AutoFit feature is used.

`autoFitBehavior(behavior: Word.AutoFitBehavior): void;`
#### Parameters

behavior[Word.AutoFitBehavior](https://learn.microsoft.com/en-us/javascript/api/word/word.autofitbehavior)
How Word resizes the specified table with the AutoFit feature is used.

#### Returns

void

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Determines how Microsoft Word resizes a table when the AutoFit feature is used.

`autoFitBehavior(behavior: "FixedSize" | "Content" | "Window"): void;`
#### Parameters

behavior
"FixedSize" | "Content" | "Window"

How Word resizes the specified table with the AutoFit feature is used.

#### Returns

void

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Autofits the table columns to the width of the window.

`autoFitWindow(): void;`
#### Returns

void

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Applies a predefined look to a table.

`autoFormat(options?: Word.TableAutoFormatOptions): void;`
#### Parameters

#### Returns

void

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Converts a table to text.

`convertToText(options?: Word.TableConvertToTextOptions): Word.Range;`
#### Parameters

#### Returns

A `Range` object that represents the converted text.

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Deletes specific columns. This is applicable to uniform tables.

`deleteColumns(columnIndex: number, columnCount?: number): void;`
#### Parameters

columnIndex
number

The first column to delete.

columnCount
number

Optional. The number of columns to delete. Default 1.

#### Returns

void

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Deletes specific rows.

`deleteRows(rowIndex: number, rowCount?: number): void;`
#### Parameters

rowIndex
number

The first row to delete.

rowCount
number

Optional. The number of rows to delete. Default 1.

#### Returns

void

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Distributes the column widths evenly. This is applicable to uniform tables.

`distributeColumns(): void;`
#### Returns

void

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the border style for the specified border.

`getBorder(borderLocation: Word.BorderLocation): Word.TableBorder;`
#### Parameters

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/40-tables/manage-formatting.yaml

// Gets border details about the first table in the document.
await Word.run(async (context) => {
  const firstTable: Word.Table = context.document.body.tables.getFirst();
  const borderLocation = Word.BorderLocation.top;
  const border: Word.TableBorder = firstTable.getBorder(borderLocation);
  border.load(["type", "color", "width"]);
  await context.sync();

  console.log(
    `Details about the ${borderLocation} border of the first table:`,
    `- Color: ${border.color}`,
    `- Type: ${border.type}`,
    `- Width: ${border.width} points`,
  );
});
```

Gets the border style for the specified border.

`getBorder(borderLocation: "Top" | "Left" | "Bottom" | "Right" | "InsideHorizontal" | "InsideVertical" | "Inside" | "Outside" | "All"): Word.TableBorder;`
#### Parameters

borderLocation
"Top" | "Left" | "Bottom" | "Right" | "InsideHorizontal" | "InsideVertical" | "Inside" | "Outside" | "All"

The border location.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table cell at a specified row and column. Throws an `ItemNotFound` error if the specified table cell doesn't exist.

`getCell(rowIndex: number, cellIndex: number): Word.TableCell;`
#### Parameters

rowIndex
number

The index of the row.

cellIndex
number

The index of the cell in the row.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/40-tables/table-cell-access.yaml

// Gets the content of the first cell in the first table.
await Word.run(async (context) => {
  const firstCell: Word.Body = context.document.body.tables.getFirst().getCell(0, 0).body;
  firstCell.load("text");

  await context.sync();
  console.log("First cell's text is: " + firstCell.text);
});
```

Gets the table cell at a specified row and column. If the specified table cell doesn't exist, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`getCellOrNullObject(rowIndex: number, cellIndex: number): Word.TableCell;`
#### Parameters

rowIndex
number

The index of the row.

cellIndex
number

The index of the cell in the row.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets cell padding in points.

`getCellPadding(cellPaddingLocation: Word.CellPaddingLocation): OfficeExtension.ClientResult<number>;`
#### Parameters

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/40-tables/manage-formatting.yaml

// Gets cell padding details about the first table in the document.
await Word.run(async (context) => {
  const firstTable: Word.Table = context.document.body.tables.getFirst();
  const cellPaddingLocation = Word.CellPaddingLocation.right;
  const cellPadding = firstTable.getCellPadding(cellPaddingLocation);
  await context.sync();

  console.log(
    `Cell padding details about the ${cellPaddingLocation} border of the first table: ${cellPadding.value} points`,
  );
});
```

Gets cell padding in points.

`getCellPadding(cellPaddingLocation: "Top" | "Left" | "Bottom" | "Right"): OfficeExtension.ClientResult<number>;`
#### Parameters

cellPaddingLocation
"Top" | "Left" | "Bottom" | "Right"

The cell padding location must be `top`, `left`, `bottom`, or `right`.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the next table. Throws an `ItemNotFound` error if this table is the last one.

`getNext(): Word.Table;`
#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the paragraph after the table. Throws an `ItemNotFound` error if there isn't a paragraph after the table.

`getParagraphAfter(): Word.Paragraph;`
#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the paragraph after the table. If there isn't a paragraph after the table, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`getParagraphAfterOrNullObject(): Word.Paragraph;`
#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the paragraph before the table. Throws an `ItemNotFound` error if there isn't a paragraph before the table.

`getParagraphBefore(): Word.Paragraph;`
#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the paragraph before the table. If there isn't a paragraph before the table, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`getParagraphBeforeOrNullObject(): Word.Paragraph;`
#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the range that contains this table, or the range at the start or end of the table.

`getRange(rangeLocation?: Word.RangeLocation.whole | Word.RangeLocation.start | Word.RangeLocation.end | Word.RangeLocation.after | "Whole" | "Start" | "End" | "After"): Word.Range;`
#### Parameters

rangeLocation
[whole](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-whole-member) | [start](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-end-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-after-member) | "Whole" | "Start" | "End" | "After"

Optional. The range location must be `whole`, `start`, `end`, or `after`.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts a content control on the table.

`insertContentControl(): Word.ContentControl;`
#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts a paragraph at the specified location.

`insertParagraph(paragraphText: string, insertLocation: Word.InsertLocation.before | Word.InsertLocation.after | "Before" | "After"): Word.Paragraph;`
#### Parameters

paragraphText
string

The paragraph text to be inserted.

insertLocation
[before](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-before-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-after-member) | "Before" | "After"

The value must be `before` or `after`.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts a table with the specified number of rows and columns.

`insertTable(rowCount: number, columnCount: number, insertLocation: Word.InsertLocation.before | Word.InsertLocation.after | "Before" | "After", values?: string[][]): Word.Table;`
#### Parameters

rowCount
number

The number of rows in the table.

columnCount
number

The number of columns in the table.

insertLocation
[before](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-before-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-after-member) | "Before" | "After"

The value must be `before` or `after`.

values
string[][]

Optional 2D array. Cells are filled if the corresponding strings are specified in the array.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

`load(options?: Word.Interfaces.TableLoadOptions): Word.Table;`
#### Parameters

#### Returns

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

`load(propertyNames?: string | string[]): Word.Table;`
#### Parameters

propertyNames
string | string[]

A comma-delimited string or an array of strings that specify the properties to load.

#### Returns

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

```
load(propertyNamesAndPaths?: {
            select?: string;
            expand?: string;
        }): Word.Table;
```

#### Parameters

propertyNamesAndPaths
{ select?: string; expand?: string; }

`propertyNamesAndPaths.select` is a comma-delimited string that specifies the properties to load, and `propertyNamesAndPaths.expand` is a comma-delimited string that specifies the navigation properties to load.

#### Returns

Merges the cells bounded inclusively by a first and last cell.

`mergeCells(topRow: number, firstCell: number, bottomRow: number, lastCell: number): Word.TableCell;`
#### Parameters

topRow
number

The row of the first cell.

firstCell
number

The index of the first cell in its row.

bottomRow
number

The row of the last cell.

lastCell
number

The index of the last cell in its row.

#### Returns

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Updates the table with the characteristics of the predefined table format set when the `autoFormat` method was called. The default predefined format is [TableFormatType.none](https://learn.microsoft.com/en-us/javascript/api/word/word.tableformattype).

`reapplyAutoFormat(): void;`
#### Returns

void

#### Remarks

[API set: WordApiDesktop 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Performs a search with the specified search options on the scope of the `Table` object. The search results are a collection of `Range` objects.

```
search(searchText: string, searchOptions?: Word.SearchOptions | {
            ignorePunct?: boolean;
            ignoreSpace?: boolean;
            matchCase?: boolean;
            matchPrefix?: boolean;
            matchSuffix?: boolean;
            matchWholeWord?: boolean;
            matchWildcards?: boolean;
        }): Word.RangeCollection;
```

#### Parameters

searchText
string

The search text.

searchOptions
[Word.SearchOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.searchoptions) | { ignorePunct?: boolean; ignoreSpace?: boolean; matchCase?: boolean; matchPrefix?: boolean; matchSuffix?: boolean; matchWholeWord?: boolean; matchWildcards?: boolean; }

Optional. Options for the search.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Selects the table, or the position at the start or end of the table, and navigates the Word UI to it.

`select(selectionMode?: Word.SelectionMode): void;`
#### Parameters

selectionMode[Word.SelectionMode](https://learn.microsoft.com/en-us/javascript/api/word/word.selectionmode)
Optional. The selection mode must be `select`, `start`, or `end`. `select` is the default.

#### Returns

void

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Selects the table, or the position at the start or end of the table, and navigates the Word UI to it.

`select(selectionMode?: "Select" | "Start" | "End"): void;`
#### Parameters

selectionMode
"Select" | "Start" | "End"

Optional. The selection mode must be `select`, `start`, or `end`. `select` is the default.

#### Returns

void

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Sets multiple properties of an object at the same time. You can pass either a plain object with the appropriate properties, or another API object of the same type.

`set(properties: Interfaces.TableUpdateData, options?: OfficeExtension.UpdateOptions): void;`
#### Parameters

properties[Word.Interfaces.TableUpdateData](https://learn.microsoft.com/en-us/javascript/api/word/word.interfaces.tableupdatedata)
A JavaScript object with properties that are structured isomorphically to the properties of the object on which the method is called.

#### Returns

void

Sets multiple properties on the object at the same time, based on an existing loaded object.

`set(properties: Word.Table): void;`
#### Parameters

#### Returns

void

Sets cell padding in points.

`setCellPadding(cellPaddingLocation: Word.CellPaddingLocation, cellPadding: number): void;`
#### Parameters

cellPadding
number

The cell padding.

#### Returns

void

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Sets cell padding in points.

`setCellPadding(cellPaddingLocation: "Top" | "Left" | "Bottom" | "Right", cellPadding: number): void;`
#### Parameters

cellPaddingLocation
"Top" | "Left" | "Bottom" | "Right"

The cell padding location must be `top`, `left`, `bottom`, or `right`.

cellPadding
number

The cell padding.

#### Returns

void

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Overrides the JavaScript `toJSON()` method in order to provide more useful output when an API object is passed to `JSON.stringify()`. (`JSON.stringify`, in turn, calls the `toJSON` method of the object that's passed to it.) Whereas the original `Word.Table` object is an API object, the `toJSON` method returns a plain JavaScript object (typed as `Word.Interfaces.TableData`) that contains shallow copies of any loaded child properties from the original object.

`toJSON(): Word.Interfaces.TableData;`
#### Returns

Track the object for automatic adjustment based on surrounding changes in the document. This call is a shorthand for [context.trackedObjects.add(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). If you're using this object across `.sync` calls and outside the sequential execution of a ".run" batch, and get an "InvalidObjectPath" error when setting a property or invoking a method on the object, you need to add the object to the tracked object collection when the object was first created. If this object is part of a collection, you should also track the parent collection.

`track(): Word.Table;`
#### Returns

Release the memory associated with this object, if it has previously been tracked. This call is shorthand for [context.trackedObjects.remove(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). Having many tracked objects slows down the host application, so please remember to free any objects you add, once you're done using them. You'll need to call `context.sync()` before the memory release takes effect.

`untrack(): Word.Table;`
#### Returns




# SOURCE: https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture
---
Title: Word.InlinePicture class - Office Add-ins

URL Source: https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture

Markdown Content:
Represents an inline picture.

Extends

[alt Text Description](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-alttextdescription-member)Specifies a string that represents the alternative text associated with the inline image.
[alt Text Title](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-alttexttitle-member)Specifies a string that contains the title for the inline image.
[context](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-context-member)The request context associated with the object. This connects the add-in's process to the Office host application's process.
[height](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-height-member)Specifies a number that describes the height of the inline image.
[hyperlink](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-hyperlink-member)Specifies a hyperlink on the image. Use a '#' to separate the address part from the optional location part.
[image Format](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-imageformat-member)Gets the format of the inline image.
[lock Aspect Ratio](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-lockaspectratio-member)Specifies whether the inline image retains its original proportions when you resize it.
[paragraph](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-paragraph-member)Gets the parent paragraph that contains the inline image.
[parent Content Control](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-parentcontentcontrol-member)Gets the content control that contains the inline image. Throws an `ItemNotFound` error if there isn't a parent content control.
[parent Content Control OrNull Object](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-parentcontentcontrolornullobject-member)Gets the content control that contains the inline image. If there isn't a parent content control, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[parent Table](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-parenttable-member)Gets the table that contains the inline image. Throws an `ItemNotFound` error if it isn't contained in a table.
[parent Table Cell](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-parenttablecell-member)Gets the table cell that contains the inline image. Throws an `ItemNotFound` error if it isn't contained in a table cell.
[parent Table Cell OrNull Object](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-parenttablecellornullobject-member)Gets the table cell that contains the inline image. If it isn't contained in a table cell, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[parent Table OrNull Object](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-parenttableornullobject-member)Gets the table that contains the inline image. If it isn't contained in a table, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[width](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-width-member)Specifies a number that describes the width of the inline image.

[delete()](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-delete-member(1))Deletes the inline picture from the document.
[get Base64Image Src()](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-getbase64imagesrc-member(1))Gets the Base64-encoded string representation of the inline image.
[get Next()](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-getnext-member(1))Gets the next inline image. Throws an `ItemNotFound` error if this inline image is the last one.
[get Next OrNull Object()](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-getnextornullobject-member(1))Gets the next inline image. If this inline image is the last one, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[get Range(range Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-getrange-member(1))Gets the picture, or the starting or ending point of the picture, as a range.
[insert Break(break Type, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-insertbreak-member(1))Inserts a break at the specified location in the main document.
[insert Content Control()](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-insertcontentcontrol-member(1))Wraps the inline picture with a rich text content control.
[insert File From Base64(base64File, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-insertfilefrombase64-member(1))Inserts a document at the specified location.
[insert Html(html, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-inserthtml-member(1))Inserts HTML at the specified location.
[insert Inline Picture From Base64(base64Encoded Image, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-insertinlinepicturefrombase64-member(1))Inserts an inline picture at the specified location.
[insert Ooxml(ooxml, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-insertooxml-member(1))Inserts OOXML at the specified location.
[insert Paragraph(paragraph Text, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-insertparagraph-member(1))Inserts a paragraph at the specified location.
[insert Text(text, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-inserttext-member(1))Inserts text at the specified location.
[load(options)](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-load-member(1))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[load(property Names)](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-load-member(2))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[load(property Names And Paths)](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-load-member(3))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[select(selection Mode)](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-select-member(1))Selects the inline picture. This causes Word to scroll to the selection.
[select(selection Mode)](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-select-member(2))Selects the inline picture. This causes Word to scroll to the selection.
[set(properties, options)](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-set-member(1))Sets multiple properties of an object at the same time. You can pass either a plain object with the appropriate properties, or another API object of the same type.
[set(properties)](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-set-member(2))Sets multiple properties on the object at the same time, based on an existing loaded object.
[toJSON()](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-tojson-member(1))Overrides the JavaScript `toJSON()` method in order to provide more useful output when an API object is passed to `JSON.stringify()`. (`JSON.stringify`, in turn, calls the `toJSON` method of the object that's passed to it.) Whereas the original `Word.InlinePicture` object is an API object, the `toJSON` method returns a plain JavaScript object (typed as `Word.Interfaces.InlinePictureData`) that contains shallow copies of any loaded child properties from the original object.
[track()](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-track-member(1))Track the object for automatic adjustment based on surrounding changes in the document. This call is a shorthand for [context.trackedObjects.add(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). If you're using this object across `.sync` calls and outside the sequential execution of a ".run" batch, and get an "InvalidObjectPath" error when setting a property or invoking a method on the object, you need to add the object to the tracked object collection when the object was first created. If this object is part of a collection, you should also track the parent collection.
[untrack()](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-untrack-member(1))Release the memory associated with this object, if it has previously been tracked. This call is shorthand for [context.trackedObjects.remove(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). Having many tracked objects slows down the host application, so please remember to free any objects you add, once you're done using them. You'll need to call `context.sync()` before the memory release takes effect.

Specifies a string that represents the alternative text associated with the inline image.

`altTextDescription: string;`
#### Property Value

string

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies a string that contains the title for the inline image.

`altTextTitle: string;`
#### Property Value

string

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

The request context associated with the object. This connects the add-in's process to the Office host application's process.

`context: RequestContext;`
#### Property Value

Specifies a number that describes the height of the inline image.

`height: number;`
#### Property Value

number

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies a hyperlink on the image. Use a '#' to separate the address part from the optional location part.

`hyperlink: string;`
#### Property Value

string

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the format of the inline image.

`readonly imageFormat: Word.ImageFormat | "Unsupported" | "Undefined" | "Bmp" | "Jpeg" | "Gif" | "Tiff" | "Png" | "Icon" | "Exif" | "Wmf" | "Emf" | "Pict" | "Pdf" | "Svg";`
#### Property Value

[Word.ImageFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.imageformat) | "Unsupported" | "Undefined" | "Bmp" | "Jpeg" | "Gif" | "Tiff" | "Png" | "Icon" | "Exif" | "Wmf" | "Emf" | "Pict" | "Pdf" | "Svg"

#### Remarks

[API set: WordApiDesktop 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/15-images/insert-and-get-pictures.yaml

// Gets the first image in the document.
await Word.run(async (context) => {
  const firstPicture: Word.InlinePicture = context.document.body.inlinePictures.getFirst();
  firstPicture.load("width, height, imageFormat");

  await context.sync();
  console.log(`Image dimensions: ${firstPicture.width} x ${firstPicture.height}`, `Image format: ${firstPicture.imageFormat}`);
  // Get the image encoded as Base64.
  const base64 = firstPicture.getBase64ImageSrc();

  await context.sync();
  console.log(base64.value);
});
```

Specifies whether the inline image retains its original proportions when you resize it.

`lockAspectRatio: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the parent paragraph that contains the inline image.

`readonly paragraph: Word.Paragraph;`
#### Property Value

#### Remarks

[API set: WordApi 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the content control that contains the inline image. Throws an `ItemNotFound` error if there isn't a parent content control.

`readonly parentContentControl: Word.ContentControl;`
#### Property Value

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the content control that contains the inline image. If there isn't a parent content control, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`readonly parentContentControlOrNullObject: Word.ContentControl;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table that contains the inline image. Throws an `ItemNotFound` error if it isn't contained in a table.

`readonly parentTable: Word.Table;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table cell that contains the inline image. Throws an `ItemNotFound` error if it isn't contained in a table cell.

`readonly parentTableCell: Word.TableCell;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table cell that contains the inline image. If it isn't contained in a table cell, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`readonly parentTableCellOrNullObject: Word.TableCell;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table that contains the inline image. If it isn't contained in a table, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`readonly parentTableOrNullObject: Word.Table;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies a number that describes the width of the inline image.

`width: number;`
#### Property Value

number

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Deletes the inline picture from the document.

`delete(): void;`
#### Returns

void

#### Remarks

[API set: WordApi 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the Base64-encoded string representation of the inline image.

`getBase64ImageSrc(): OfficeExtension.ClientResult<string>;`
#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/15-images/insert-and-get-pictures.yaml

// Gets the first image in the document.
await Word.run(async (context) => {
  const firstPicture: Word.InlinePicture = context.document.body.inlinePictures.getFirst();
  firstPicture.load("width, height, imageFormat");

  await context.sync();
  console.log(`Image dimensions: ${firstPicture.width} x ${firstPicture.height}`, `Image format: ${firstPicture.imageFormat}`);
  // Get the image encoded as Base64.
  const base64 = firstPicture.getBase64ImageSrc();

  await context.sync();
  console.log(base64.value);
});
```

Gets the next inline image. Throws an `ItemNotFound` error if this inline image is the last one.

`getNext(): Word.InlinePicture;`
#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// To use this snippet, add an inline picture to the document and assign it an alt text title.
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
    
    // Create a proxy object for the first inline picture.
    const firstPicture = context.document.body.inlinePictures.getFirstOrNullObject();

    // Queue a command to load the alternative text title of the picture.
    firstPicture.load('altTextTitle');

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    if (firstPicture.isNullObject) {
        console.log('There are no inline pictures in this document.')
    } else {
        console.log(firstPicture.altTextTitle);
    }
});
```

Gets the next inline image. If this inline image is the last one, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`getNextOrNullObject(): Word.InlinePicture;`
#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// To use this snippet, add an inline picture to the document and assign it an alt text title.
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
    
    // Create a proxy object for the first inline picture.
    const firstPicture = context.document.body.inlinePictures.getFirstOrNullObject();

    // Queue a command to load the alternative text title of the picture.
    firstPicture.load('altTextTitle');

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    if (firstPicture.isNullObject) {
        console.log('There are no inline pictures in this document.')
    } else {
        console.log(firstPicture.altTextTitle);
    }
});
```

Gets the picture, or the starting or ending point of the picture, as a range.

`getRange(rangeLocation?: Word.RangeLocation.whole | Word.RangeLocation.start | Word.RangeLocation.end | "Whole" | "Start" | "End"): Word.Range;`
#### Parameters

rangeLocation
[whole](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-whole-member) | [start](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation#word-word-rangelocation-end-member) | "Whole" | "Start" | "End"

Optional. The range location must be `whole`, `start`, or `end`.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts a break at the specified location in the main document.

`insertBreak(breakType: Word.BreakType | "Page" | "Next" | "SectionNext" | "SectionContinuous" | "SectionEven" | "SectionOdd" | "Line", insertLocation: Word.InsertLocation.before | Word.InsertLocation.after | "Before" | "After"): void;`
#### Parameters

breakType
[Word.BreakType](https://learn.microsoft.com/en-us/javascript/api/word/word.breaktype) | "Page" | "Next" | "SectionNext" | "SectionContinuous" | "SectionEven" | "SectionOdd" | "Line"

The break type to add.

insertLocation
[before](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-before-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-after-member) | "Before" | "After"

The value must be `before` or `after`.

#### Returns

void

#### Remarks

[API set: WordApi 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Wraps the inline picture with a rich text content control.

`insertContentControl(): Word.ContentControl;`
#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts a document at the specified location.

`insertFileFromBase64(base64File: string, insertLocation: Word.InsertLocation.before | Word.InsertLocation.after | "Before" | "After"): Word.Range;`
#### Parameters

base64File
string

The Base64-encoded content of a .docx file.

insertLocation
[before](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-before-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-after-member) | "Before" | "After"

The value must be `before` or `after`.

#### Returns

#### Remarks

[API set: WordApi 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Insertion isn't supported if the document being inserted contains an ActiveX control (likely in a form field). Consider replacing such a form field with a content control or other option appropriate for your scenario.

Inserts HTML at the specified location.

`insertHtml(html: string, insertLocation: Word.InsertLocation.before | Word.InsertLocation.after | "Before" | "After"): Word.Range;`
#### Parameters

html
string

The HTML to be inserted.

insertLocation
[before](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-before-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-after-member) | "Before" | "After"

The value must be `before` or `after`.

#### Returns

#### Remarks

[API set: WordApi 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts an inline picture at the specified location.

`insertInlinePictureFromBase64(base64EncodedImage: string, insertLocation: Word.InsertLocation.replace | Word.InsertLocation.before | Word.InsertLocation.after | "Replace" | "Before" | "After"): Word.InlinePicture;`
#### Parameters

base64EncodedImage
string

The Base64-encoded image to be inserted.

insertLocation
[replace](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-replace-member) | [before](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-before-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-after-member) | "Replace" | "Before" | "After"

The value must be `replace`, `before`, or `after`.

#### Returns

#### Remarks

[API set: WordApi 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts OOXML at the specified location.

`insertOoxml(ooxml: string, insertLocation: Word.InsertLocation.before | Word.InsertLocation.after | "Before" | "After"): Word.Range;`
#### Parameters

ooxml
string

The OOXML to be inserted.

insertLocation
[before](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-before-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-after-member) | "Before" | "After"

The value must be `before` or `after`.

#### Returns

#### Remarks

[API set: WordApi 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts a paragraph at the specified location.

`insertParagraph(paragraphText: string, insertLocation: Word.InsertLocation.before | Word.InsertLocation.after | "Before" | "After"): Word.Paragraph;`
#### Parameters

paragraphText
string

The paragraph text to be inserted.

insertLocation
[before](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-before-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-after-member) | "Before" | "After"

The value must be `before` or `after`.

#### Returns

#### Remarks

[API set: WordApi 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts text at the specified location.

`insertText(text: string, insertLocation: Word.InsertLocation.before | Word.InsertLocation.after | "Before" | "After"): Word.Range;`
#### Parameters

text
string

Text to be inserted.

insertLocation
[before](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-before-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-after-member) | "Before" | "After"

The value must be `before` or `after`.

#### Returns

#### Remarks

[API set: WordApi 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

`load(options?: Word.Interfaces.InlinePictureLoadOptions): Word.InlinePicture;`
#### Parameters

#### Returns

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

`load(propertyNames?: string | string[]): Word.InlinePicture;`
#### Parameters

propertyNames
string | string[]

A comma-delimited string or an array of strings that specify the properties to load.

#### Returns

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

```
load(propertyNamesAndPaths?: {
            select?: string;
            expand?: string;
        }): Word.InlinePicture;
```

#### Parameters

propertyNamesAndPaths
{ select?: string; expand?: string; }

`propertyNamesAndPaths.select` is a comma-delimited string that specifies the properties to load, and `propertyNamesAndPaths.expand` is a comma-delimited string that specifies the navigation properties to load.

#### Returns

Selects the inline picture. This causes Word to scroll to the selection.

`select(selectionMode?: Word.SelectionMode): void;`
#### Parameters

selectionMode[Word.SelectionMode](https://learn.microsoft.com/en-us/javascript/api/word/word.selectionmode)
Optional. The selection mode must be `select`, `start`, or `end`. `select` is the default.

#### Returns

void

#### Remarks

[API set: WordApi 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Selects the inline picture. This causes Word to scroll to the selection.

`select(selectionMode?: "Select" | "Start" | "End"): void;`
#### Parameters

selectionMode
"Select" | "Start" | "End"

Optional. The selection mode must be `select`, `start`, or `end`. `select` is the default.

#### Returns

void

#### Remarks

[API set: WordApi 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Sets multiple properties of an object at the same time. You can pass either a plain object with the appropriate properties, or another API object of the same type.

`set(properties: Interfaces.InlinePictureUpdateData, options?: OfficeExtension.UpdateOptions): void;`
#### Parameters

#### Returns

void

Sets multiple properties on the object at the same time, based on an existing loaded object.

`set(properties: Word.InlinePicture): void;`
#### Parameters

#### Returns

void

Overrides the JavaScript `toJSON()` method in order to provide more useful output when an API object is passed to `JSON.stringify()`. (`JSON.stringify`, in turn, calls the `toJSON` method of the object that's passed to it.) Whereas the original `Word.InlinePicture` object is an API object, the `toJSON` method returns a plain JavaScript object (typed as `Word.Interfaces.InlinePictureData`) that contains shallow copies of any loaded child properties from the original object.

`toJSON(): Word.Interfaces.InlinePictureData;`
#### Returns

Track the object for automatic adjustment based on surrounding changes in the document. This call is a shorthand for [context.trackedObjects.add(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). If you're using this object across `.sync` calls and outside the sequential execution of a ".run" batch, and get an "InvalidObjectPath" error when setting a property or invoking a method on the object, you need to add the object to the tracked object collection when the object was first created. If this object is part of a collection, you should also track the parent collection.

`track(): Word.InlinePicture;`
#### Returns

Release the memory associated with this object, if it has previously been tracked. This call is shorthand for [context.trackedObjects.remove(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). Having many tracked objects slows down the host application, so please remember to free any objects you add, once you're done using them. You'll need to call `context.sync()` before the memory release takes effect.

`untrack(): Word.InlinePicture;`
#### Returns

Collaborate with us on GitHub

The source for this content can be found on GitHub, where you can also create and review issues and pull requests. For more information, see [our contributor guide](https://github.com/OfficeDev/office-js-docs-reference/blob/main/Contributing.md).

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#)




# SOURCE: https://learn.microsoft.com/en-us/javascript/api/word/word.font
---
Title: Word.Font class - Office Add-ins

URL Source: https://learn.microsoft.com/en-us/javascript/api/word/word.font

Markdown Content:
# Word.Font class - Office Add-ins | Microsoft Learn

[Skip to main content](https://learn.microsoft.com/en-us/javascript/api/word/word.font#main)[Skip to in-page navigation](https://learn.microsoft.com/en-us/javascript/api/word/word.font#side-doc-outline)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/javascript/api/word/word.font#)

## Microsoft Build 2026

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/javascript/api/word/word.font#)

![Image 1](https://learn.microsoft.com/en-us/javascript/api/word/word.font)

![Image 2](https://learn.microsoft.com/en-us/javascript/api/word/word.font)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Analytics](https://learn.microsoft.com/en-us/users/me/analytics/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/javascript/api/word/word.font#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Register now. Spots filling fast

[Microsoft Build](https://build.microsoft.com/home?wt.mc_ID=msbuild26_ciarmar_corp_np_oo_MSL_reg)
Build, ship, and scale with AI-first tools and platforms.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Register now. Spots filling fast

[Microsoft Build](https://build.microsoft.com/home?wt.mc_ID=msbuild26_ciarmar_corp_np_oo_MSL_reg)
Build, ship, and scale with AI-first tools and platforms.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Register now. Spots filling fast

[Microsoft Build](https://build.microsoft.com/home?wt.mc_ID=msbuild26_ciarmar_corp_np_oo_MSL_reg)
Build, ship, and scale with AI-first tools and platforms.

*   Topics

    *   [Agents](https://learn.microsoft.com/en-us/agents/)
Key concepts and resources for agentic computing 
    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Register now. Spots filling fast

[Microsoft Build](https://build.microsoft.com/home?wt.mc_ID=msbuild26_ciarmar_corp_np_oo_MSL_reg)
Build, ship, and scale with AI-first tools and platforms.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/javascript/api/word/word.font#)

![Image 3](https://learn.microsoft.com/en-us/javascript/api/word/word.font)

![Image 4](https://learn.microsoft.com/en-us/javascript/api/word/word.font)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Analytics](https://learn.microsoft.com/en-us/users/me/analytics/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/javascript/api/word/word.font#)

[Office Add-ins](https://learn.microsoft.com/en-us/office/dev/add-ins/)
*   Guides
    *   [Beginners](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/learning-path-beginner)
    *   [Transition from VSTO](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/learning-path-transition)

*   Office applications
    *   [Excel](https://learn.microsoft.com/en-us/office/dev/add-ins/excel)
    *   [OneNote](https://learn.microsoft.com/en-us/office/dev/add-ins/onenote)
    *   [Outlook](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook)
    *   [PowerPoint](https://learn.microsoft.com/en-us/office/dev/add-ins/powerpoint)
    *   [Project](https://learn.microsoft.com/en-us/office/dev/add-ins/project)
    *   [Visio](https://learn.microsoft.com/en-us/office/dev/add-ins/visio)
    *   [Word](https://learn.microsoft.com/en-us/office/dev/add-ins/word)

*   Resources
    *   [Office Dev Center](https://developer.microsoft.com/office)
    *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/office-add-ins/)
    *   [Samples](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Samples,Office%20Add-ins)
    *   [Tools](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Tools,Office%20Add-ins)
    *   [Videos](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Videos,Podcasts,Office%20Add-ins)
    *   [Community Calls](https://aka.ms/M365DevCalls)
    *   [Developer Program](https://aka.ms/m365devprogram)
    *   [Support](https://developer.microsoft.com/office#officecommunity)
    *   [All Resources](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Office)

*   More
    *   Guides
        *   [Beginners](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/learning-path-beginner)
        *   [Transition from VSTO](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/learning-path-transition)

    *   Office applications
        *   [Excel](https://learn.microsoft.com/en-us/office/dev/add-ins/excel)
        *   [OneNote](https://learn.microsoft.com/en-us/office/dev/add-ins/onenote)
        *   [Outlook](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook)
        *   [PowerPoint](https://learn.microsoft.com/en-us/office/dev/add-ins/powerpoint)
        *   [Project](https://learn.microsoft.com/en-us/office/dev/add-ins/project)
        *   [Visio](https://learn.microsoft.com/en-us/office/dev/add-ins/visio)
        *   [Word](https://learn.microsoft.com/en-us/office/dev/add-ins/word)

    *   Resources
        *   [Office Dev Center](https://developer.microsoft.com/office)
        *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/office-add-ins/)
        *   [Samples](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Samples,Office%20Add-ins)
        *   [Tools](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Tools,Office%20Add-ins)
        *   [Videos](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Videos,Podcasts,Office%20Add-ins)
        *   [Community Calls](https://aka.ms/M365DevCalls)
        *   [Developer Program](https://aka.ms/m365devprogram)
        *   [Support](https://developer.microsoft.com/office#officecommunity)
        *   [All Resources](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Office)

[Free account](https://aka.ms/m365devprogram)

Version

Word JavaScript API Preview
*   Common JavaScript API
    *   [Preview](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=common-js-preview)
    *   [Release](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=common-js)

*   Excel JavaScript API
    *   [Preview](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-preview)
    *   [Online only](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-online)
    *   [1.1 Desktop only](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-desktop-1.1)
    *   [1.20](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-1.20)
    *   [1.19](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-1.19)
    *   [1.18](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-1.18)
    *   [1.17](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-1.17)
    *   [1.16](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-1.16)
    *   [1.15](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-1.15)
    *   [1.14](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-1.14)
    *   [1.13](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-1.13)
    *   [1.12](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-1.12)
    *   [1.11](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-1.11)
    *   [1.10](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-1.10)
    *   [1.9](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-1.9)
    *   [1.8](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-1.8)
    *   [1.7](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-1.7)
    *   [1.6](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-1.6)
    *   [1.5](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-1.5)
    *   [1.4](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-1.4)
    *   [1.3](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-1.3)
    *   [1.2](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-1.2)
    *   [1.1](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=excel-js-1.1)

*   [OneNote JavaScript API 1.1](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=onenote-js-1.1)
*   Outlook JavaScript API
    *   [Preview](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=outlook-js-preview)
    *   [1.15](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=outlook-js-1.15)
    *   [1.14](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=outlook-js-1.14)
    *   [1.13](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=outlook-js-1.13)
    *   [1.12](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=outlook-js-1.12)
    *   [1.11](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=outlook-js-1.11)
    *   [1.10](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=outlook-js-1.10)
    *   [1.9](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=outlook-js-1.9)
    *   [1.8](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=outlook-js-1.8)
    *   [1.7](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=outlook-js-1.7)
    *   [1.6](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=outlook-js-1.6)
    *   [1.5](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=outlook-js-1.5)
    *   [1.4](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=outlook-js-1.4)
    *   [1.3](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=outlook-js-1.3)
    *   [1.2](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=outlook-js-1.2)
    *   [1.1](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=outlook-js-1.1)

*   PowerPoint JavaScript API
    *   [Preview](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=powerpoint-js-preview)
    *   [1.10](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=powerpoint-js-1.10)
    *   [1.9](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=powerpoint-js-1.9)
    *   [1.8](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=powerpoint-js-1.8)
    *   [1.7](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=powerpoint-js-1.7)
    *   [1.6](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=powerpoint-js-1.6)
    *   [1.5](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=powerpoint-js-1.5)
    *   [1.4](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=powerpoint-js-1.4)
    *   [1.3](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=powerpoint-js-1.3)
    *   [1.2](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=powerpoint-js-1.2)
    *   [1.1](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=powerpoint-js-1.1)

*   [Visio JavaScript API 1.1](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=visio-js-1.1)
*   Word JavaScript API
    *   [Preview](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-preview)
    *   [Online only](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-online)
    *   [1.5 Desktop only](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-desktop-1.5)
    *   [1.4 Desktop only](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-desktop-1.4)
    *   [1.3 Desktop only](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-desktop-1.3)
    *   [1.2 Desktop only](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-desktop-1.2)
    *   [1.1 Desktop only](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-desktop-1.1)
    *   [1.5 Hidden Document](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-1.5-hidden-document)
    *   [1.4 Hidden Document](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-1.4-hidden-document)
    *   [1.3 Hidden Document](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-1.3-hidden-document)
    *   [1.9](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-1.9)
    *   [1.8](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-1.8)
    *   [1.7](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-1.7)
    *   [1.6](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-1.6)
    *   [1.5](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-1.5)
    *   [1.4](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-1.4)
    *   [1.3](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-1.3)
    *   [1.2](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-1.2)
    *   [1.1](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-1.1)

Search 

 Suggestions will filter as you type 

*   [Office Add-ins Documentation](https://learn.microsoft.com/en-us/office/dev/add-ins/?view=word-js-preview)
*   [About Office Add-ins](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/office-add-ins?view=word-js-preview)
*   Get started
*   Development lifecycle
*   Excel
*   OneNote
*   Outlook
*   PowerPoint
*   Project
*   Visio
*   Word
*   Transition from VSTO and COM
*   Resources
*   API reference
    *   [API reference overview](https://learn.microsoft.com/en-us/javascript/api/overview?view=word-js-preview)
    *   [Excel](https://learn.microsoft.com/en-us/javascript/api/excel?view=word-js-preview)
    *   [OneNote](https://learn.microsoft.com/en-us/javascript/api/onenote?view=word-js-preview)
    *   [Outlook](https://learn.microsoft.com/en-us/javascript/api/outlook?view=word-js-preview)
    *   [PowerPoint](https://learn.microsoft.com/en-us/javascript/api/powerpoint?view=word-js-preview)
    *   [Visio](https://learn.microsoft.com/en-us/javascript/api/visio?view=word-js-preview)
    *   Word
        *   [Word](https://learn.microsoft.com/en-us/javascript/api/word?view=word-js-preview)
        *   Enums
        *   [Annotation](https://learn.microsoft.com/en-us/javascript/api/word/word.annotation?view=word-js-preview)
        *   [AnnotationClickedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.annotationclickedeventargs?view=word-js-preview)
        *   [AnnotationCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.annotationcollection?view=word-js-preview)
        *   [AnnotationHoveredEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.annotationhoveredeventargs?view=word-js-preview)
        *   [AnnotationInsertedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.annotationinsertedeventargs?view=word-js-preview)
        *   [AnnotationPopupActionEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.annotationpopupactioneventargs?view=word-js-preview)
        *   [AnnotationRemovedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.annotationremovedeventargs?view=word-js-preview)
        *   [AnnotationSet](https://learn.microsoft.com/en-us/javascript/api/word/word.annotationset?view=word-js-preview)
        *   [Application](https://learn.microsoft.com/en-us/javascript/api/word/word.application?view=word-js-preview)
        *   [Bibliography](https://learn.microsoft.com/en-us/javascript/api/word/word.bibliography?view=word-js-preview)
        *   [Body](https://learn.microsoft.com/en-us/javascript/api/word/word.body?view=word-js-preview)
        *   [Bookmark](https://learn.microsoft.com/en-us/javascript/api/word/word.bookmark?view=word-js-preview)
        *   [BookmarkCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.bookmarkcollection?view=word-js-preview)
        *   [Border](https://learn.microsoft.com/en-us/javascript/api/word/word.border?view=word-js-preview)
        *   [BorderCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.bordercollection?view=word-js-preview)
        *   [BorderUniversal](https://learn.microsoft.com/en-us/javascript/api/word/word.borderuniversal?view=word-js-preview)
        *   [BorderUniversalCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.borderuniversalcollection?view=word-js-preview)
        *   [Break](https://learn.microsoft.com/en-us/javascript/api/word/word.break?view=word-js-preview)
        *   [BreakCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.breakcollection?view=word-js-preview)
        *   [BuildingBlock](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblock?view=word-js-preview)
        *   [BuildingBlockCategory](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblockcategory?view=word-js-preview)
        *   [BuildingBlockCategoryCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblockcategorycollection?view=word-js-preview)
        *   [BuildingBlockCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblockcollection?view=word-js-preview)
        *   [BuildingBlockEntryCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblockentrycollection?view=word-js-preview)
        *   [BuildingBlockGalleryContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblockgallerycontentcontrol?view=word-js-preview)
        *   [BuildingBlockTypeItem](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblocktypeitem?view=word-js-preview)
        *   [BuildingBlockTypeItemCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblocktypeitemcollection?view=word-js-preview)
        *   [Canvas](https://learn.microsoft.com/en-us/javascript/api/word/word.canvas?view=word-js-preview)
        *   [CheckboxContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.checkboxcontentcontrol?view=word-js-preview)
        *   [Coauthor](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthor?view=word-js-preview)
        *   [CoauthorCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthorcollection?view=word-js-preview)
        *   [Coauthoring](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthoring?view=word-js-preview)
        *   [CoauthoringLock](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthoringlock?view=word-js-preview)
        *   [CoauthoringLockAddOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthoringlockaddoptions?view=word-js-preview)
        *   [CoauthoringLockCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthoringlockcollection?view=word-js-preview)
        *   [CoauthoringUpdate](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthoringupdate?view=word-js-preview)
        *   [CoauthoringUpdateCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthoringupdatecollection?view=word-js-preview)
        *   [ColorFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.colorformat?view=word-js-preview)
        *   [ComboBoxContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.comboboxcontentcontrol?view=word-js-preview)
        *   [Comment](https://learn.microsoft.com/en-us/javascript/api/word/word.comment?view=word-js-preview)
        *   [CommentCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.commentcollection?view=word-js-preview)
        *   [CommentContentRange](https://learn.microsoft.com/en-us/javascript/api/word/word.commentcontentrange?view=word-js-preview)
        *   [CommentDetail](https://learn.microsoft.com/en-us/javascript/api/word/word.commentdetail?view=word-js-preview)
        *   [CommentEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.commenteventargs?view=word-js-preview)
        *   [CommentReply](https://learn.microsoft.com/en-us/javascript/api/word/word.commentreply?view=word-js-preview)
        *   [CommentReplyCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.commentreplycollection?view=word-js-preview)
        *   [ConditionalStyle](https://learn.microsoft.com/en-us/javascript/api/word/word.conditionalstyle?view=word-js-preview)
        *   [Conflict](https://learn.microsoft.com/en-us/javascript/api/word/word.conflict?view=word-js-preview)
        *   [ConflictCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.conflictcollection?view=word-js-preview)
        *   [ContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol?view=word-js-preview)
        *   [ContentControlAddedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontroladdedeventargs?view=word-js-preview)
        *   [ContentControlCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrolcollection?view=word-js-preview)
        *   [ContentControlDataChangedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontroldatachangedeventargs?view=word-js-preview)
        *   [ContentControlDeletedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontroldeletedeventargs?view=word-js-preview)
        *   [ContentControlEnteredEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrolenteredeventargs?view=word-js-preview)
        *   [ContentControlExitedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrolexitedeventargs?view=word-js-preview)
        *   [ContentControlListItem](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrollistitem?view=word-js-preview)
        *   [ContentControlListItemCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrollistitemcollection?view=word-js-preview)
        *   [ContentControlOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontroloptions?view=word-js-preview)
        *   [ContentControlPlaceholderOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrolplaceholderoptions?view=word-js-preview)
        *   [ContentControlSelectionChangedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrolselectionchangedeventargs?view=word-js-preview)
        *   [Critique](https://learn.microsoft.com/en-us/javascript/api/word/word.critique?view=word-js-preview)
        *   [CritiqueAnnotation](https://learn.microsoft.com/en-us/javascript/api/word/word.critiqueannotation?view=word-js-preview)
        *   [CritiquePopupOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.critiquepopupoptions?view=word-js-preview)
        *   [CustomProperty](https://learn.microsoft.com/en-us/javascript/api/word/word.customproperty?view=word-js-preview)
        *   [CustomPropertyCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.custompropertycollection?view=word-js-preview)
        *   [CustomXmlAddNodeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmladdnodeoptions?view=word-js-preview)
        *   [CustomXmlAddSchemaOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmladdschemaoptions?view=word-js-preview)
        *   [CustomXmlAddValidationErrorOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmladdvalidationerroroptions?view=word-js-preview)
        *   [CustomXmlAppendChildNodeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlappendchildnodeoptions?view=word-js-preview)
        *   [CustomXmlInsertNodeBeforeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlinsertnodebeforeoptions?view=word-js-preview)
        *   [CustomXmlInsertSubtreeBeforeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlinsertsubtreebeforeoptions?view=word-js-preview)
        *   [CustomXmlNode](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlnode?view=word-js-preview)
        *   [CustomXmlNodeCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlnodecollection?view=word-js-preview)
        *   [CustomXmlPart](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlpart?view=word-js-preview)
        *   [CustomXmlPartCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlpartcollection?view=word-js-preview)
        *   [CustomXmlPartScopedCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlpartscopedcollection?view=word-js-preview)
        *   [CustomXmlPrefixMapping](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlprefixmapping?view=word-js-preview)
        *   [CustomXmlPrefixMappingCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlprefixmappingcollection?view=word-js-preview)
        *   [CustomXmlReplaceChildNodeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlreplacechildnodeoptions?view=word-js-preview)
        *   [CustomXmlSchema](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlschema?view=word-js-preview)
        *   [CustomXmlSchemaCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlschemacollection?view=word-js-preview)
        *   [CustomXmlValidationError](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlvalidationerror?view=word-js-preview)
        *   [CustomXmlValidationErrorCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlvalidationerrorcollection?view=word-js-preview)
        *   [DatePickerContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.datepickercontentcontrol?view=word-js-preview)
        *   [Document](https://learn.microsoft.com/en-us/javascript/api/word/word.document?view=word-js-preview)
        *   [DocumentCheckInOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentcheckinoptions?view=word-js-preview)
        *   [DocumentCheckInWithVersionOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentcheckinwithversionoptions?view=word-js-preview)
        *   [DocumentCheckSpellingOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentcheckspellingoptions?view=word-js-preview)
        *   [DocumentCompareOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentcompareoptions?view=word-js-preview)
        *   [DocumentCountNumberedItemsOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentcountnumbereditemsoptions?view=word-js-preview)
        *   [DocumentCreated](https://learn.microsoft.com/en-us/javascript/api/word/word.documentcreated?view=word-js-preview)
        *   [DocumentEndReviewOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentendreviewoptions?view=word-js-preview)
        *   [DocumentExportAsFixedFormat2Options](https://learn.microsoft.com/en-us/javascript/api/word/word.documentexportasfixedformat2options?view=word-js-preview)
        *   [DocumentExportAsFixedFormat3Options](https://learn.microsoft.com/en-us/javascript/api/word/word.documentexportasfixedformat3options?view=word-js-preview)
        *   [DocumentExportAsFixedFormatOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentexportasfixedformatoptions?view=word-js-preview)
        *   [DocumentFollowHyperlinkOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentfollowhyperlinkoptions?view=word-js-preview)
        *   [DocumentLibraryVersion](https://learn.microsoft.com/en-us/javascript/api/word/word.documentlibraryversion?view=word-js-preview)
        *   [DocumentLibraryVersionCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.documentlibraryversioncollection?view=word-js-preview)
        *   [DocumentMergeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentmergeoptions?view=word-js-preview)
        *   [DocumentPrintOutOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentprintoutoptions?view=word-js-preview)
        *   [DocumentProperties](https://learn.microsoft.com/en-us/javascript/api/word/word.documentproperties?view=word-js-preview)
        *   [DocumentProtectOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentprotectoptions?view=word-js-preview)
        *   [DocumentRangeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentrangeoptions?view=word-js-preview)
        *   [DocumentReplyWithChangesOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentreplywithchangesoptions?view=word-js-preview)
        *   [DocumentSendFaxOverInternetOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentsendfaxoverinternetoptions?view=word-js-preview)
        *   [DocumentSendForReviewOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentsendforreviewoptions?view=word-js-preview)
        *   [DropCap](https://learn.microsoft.com/en-us/javascript/api/word/word.dropcap?view=word-js-preview)
        *   [DropDownListContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.dropdownlistcontentcontrol?view=word-js-preview)
        *   [Editor](https://learn.microsoft.com/en-us/javascript/api/word/word.editor?view=word-js-preview)
        *   [EditorCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.editorcollection?view=word-js-preview)
        *   [Field](https://learn.microsoft.com/en-us/javascript/api/word/word.field?view=word-js-preview)
        *   [FieldCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.fieldcollection?view=word-js-preview)
        *   [FillFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.fillformat?view=word-js-preview)
        *   [Font](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-preview)
        *   [FontNameCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.fontnamecollection?view=word-js-preview)
        *   [Frame](https://learn.microsoft.com/en-us/javascript/api/word/word.frame?view=word-js-preview)
        *   [FrameCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.framecollection?view=word-js-preview)
        *   [GetTextOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.gettextoptions?view=word-js-preview)
        *   [GlowFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.glowformat?view=word-js-preview)
        *   [GoToOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.gotooptions?view=word-js-preview)
        *   [GroupContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.groupcontentcontrol?view=word-js-preview)
        *   [HeadingStyle](https://learn.microsoft.com/en-us/javascript/api/word/word.headingstyle?view=word-js-preview)
        *   [HeadingStyleCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.headingstylecollection?view=word-js-preview)
        *   [HtmlDivision](https://learn.microsoft.com/en-us/javascript/api/word/word.htmldivision?view=word-js-preview)
        *   [HtmlDivisionCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.htmldivisioncollection?view=word-js-preview)
        *   [Hyperlink](https://learn.microsoft.com/en-us/javascript/api/word/word.hyperlink?view=word-js-preview)
        *   [HyperlinkAddOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.hyperlinkaddoptions?view=word-js-preview)
        *   [HyperlinkCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.hyperlinkcollection?view=word-js-preview)
        *   [Index](https://learn.microsoft.com/en-us/javascript/api/word/word.index?view=word-js-preview)
        *   [IndexAddOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.indexaddoptions?view=word-js-preview)
        *   [IndexCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.indexcollection?view=word-js-preview)
        *   [IndexMarkAllEntriesOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.indexmarkallentriesoptions?view=word-js-preview)
        *   [InlinePicture](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture?view=word-js-preview)
        *   [InlinePictureCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicturecollection?view=word-js-preview)
        *   [InsertFileOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.insertfileoptions?view=word-js-preview)
        *   [InsertShapeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.insertshapeoptions?view=word-js-preview)
        *   [LineFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.lineformat?view=word-js-preview)
        *   [LineNumbering](https://learn.microsoft.com/en-us/javascript/api/word/word.linenumbering?view=word-js-preview)
        *   [LinkFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.linkformat?view=word-js-preview)
        *   [List](https://learn.microsoft.com/en-us/javascript/api/word/word.list?view=word-js-preview)
        *   [ListCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.listcollection?view=word-js-preview)
        *   [ListFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.listformat?view=word-js-preview)
        *   [ListFormatCountNumberedItemsOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.listformatcountnumbereditemsoptions?view=word-js-preview)
        *   [ListItem](https://learn.microsoft.com/en-us/javascript/api/word/word.listitem?view=word-js-preview)
        *   [ListLevel](https://learn.microsoft.com/en-us/javascript/api/word/word.listlevel?view=word-js-preview)
        *   [ListLevelCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.listlevelcollection?view=word-js-preview)
        *   [ListTemplate](https://learn.microsoft.com/en-us/javascript/api/word/word.listtemplate?view=word-js-preview)
        *   [ListTemplateAddOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.listtemplateaddoptions?view=word-js-preview)
        *   [ListTemplateApplyOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.listtemplateapplyoptions?view=word-js-preview)
        *   [ListTemplateCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.listtemplatecollection?view=word-js-preview)
        *   [ListTemplateGallery](https://learn.microsoft.com/en-us/javascript/api/word/word.listtemplategallery?view=word-js-preview)
        *   [ListTemplateGalleryCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.listtemplategallerycollection?view=word-js-preview)
        *   [NoteItem](https://learn.microsoft.com/en-us/javascript/api/word/word.noteitem?view=word-js-preview)
        *   [NoteItemCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.noteitemcollection?view=word-js-preview)
        *   [OleFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.oleformat?view=word-js-preview)
        *   [Page](https://learn.microsoft.com/en-us/javascript/api/word/word.page?view=word-js-preview)
        *   [PageCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.pagecollection?view=word-js-preview)
        *   [PageSetup](https://learn.microsoft.com/en-us/javascript/api/word/word.pagesetup?view=word-js-preview)
        *   [Pane](https://learn.microsoft.com/en-us/javascript/api/word/word.pane?view=word-js-preview)
        *   [PaneCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.panecollection?view=word-js-preview)
        *   [Paragraph](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph?view=word-js-preview)
        *   [ParagraphAddedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraphaddedeventargs?view=word-js-preview)
        *   [ParagraphChangedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraphchangedeventargs?view=word-js-preview)
        *   [ParagraphCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraphcollection?view=word-js-preview)
        *   [ParagraphDeletedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraphdeletedeventargs?view=word-js-preview)
        *   [ParagraphFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraphformat?view=word-js-preview)
        *   [PictureContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.picturecontentcontrol?view=word-js-preview)
        *   [Range](https://learn.microsoft.com/en-us/javascript/api/word/word.range?view=word-js-preview)
        *   [RangeCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.rangecollection?view=word-js-preview)
        *   [RangeScopedCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.rangescopedcollection?view=word-js-preview)
        *   [ReadabilityStatistic](https://learn.microsoft.com/en-us/javascript/api/word/word.readabilitystatistic?view=word-js-preview)
        *   [ReadabilityStatisticCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.readabilitystatisticcollection?view=word-js-preview)
        *   [ReflectionFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.reflectionformat?view=word-js-preview)
        *   [RepeatingSectionContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.repeatingsectioncontentcontrol?view=word-js-preview)
        *   [RepeatingSectionItem](https://learn.microsoft.com/en-us/javascript/api/word/word.repeatingsectionitem?view=word-js-preview)
        *   [RepeatingSectionItemCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.repeatingsectionitemcollection?view=word-js-preview)
        *   [RequestContext](https://learn.microsoft.com/en-us/javascript/api/word/word.requestcontext?view=word-js-preview)
        *   [Reviewer](https://learn.microsoft.com/en-us/javascript/api/word/word.reviewer?view=word-js-preview)
        *   [ReviewerCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.reviewercollection?view=word-js-preview)
        *   [Revision](https://learn.microsoft.com/en-us/javascript/api/word/word.revision?view=word-js-preview)
        *   [RevisionCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.revisioncollection?view=word-js-preview)
        *   [RevisionsFilter](https://learn.microsoft.com/en-us/javascript/api/word/word.revisionsfilter?view=word-js-preview)
        *   [SearchOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.searchoptions?view=word-js-preview)
        *   [Section](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-preview)
        *   [SectionCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.sectioncollection?view=word-js-preview)
        *   [Selection](https://learn.microsoft.com/en-us/javascript/api/word/word.selection?view=word-js-preview)
        *   [SelectionConvertToTableOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectionconverttotableoptions?view=word-js-preview)
        *   [SelectionDeleteOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectiondeleteoptions?view=word-js-preview)
        *   [SelectionInsertDateTimeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectioninsertdatetimeoptions?view=word-js-preview)
        *   [SelectionInsertFormulaOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectioninsertformulaoptions?view=word-js-preview)
        *   [SelectionInsertSymbolOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectioninsertsymboloptions?view=word-js-preview)
        *   [SelectionMoveLeftRightOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectionmoveleftrightoptions?view=word-js-preview)
        *   [SelectionMoveOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectionmoveoptions?view=word-js-preview)
        *   [SelectionMoveStartEndOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectionmovestartendoptions?view=word-js-preview)
        *   [SelectionMoveUpDownOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectionmoveupdownoptions?view=word-js-preview)
        *   [SelectionNextOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectionnextoptions?view=word-js-preview)
        *   [SelectionPreviousOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectionpreviousoptions?view=word-js-preview)
        *   [SelectNodesOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectnodesoptions?view=word-js-preview)
        *   [SelectSingleNodeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectsinglenodeoptions?view=word-js-preview)
        *   [Setting](https://learn.microsoft.com/en-us/javascript/api/word/word.setting?view=word-js-preview)
        *   [SettingCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.settingcollection?view=word-js-preview)
        *   [Shading](https://learn.microsoft.com/en-us/javascript/api/word/word.shading?view=word-js-preview)
        *   [ShadingUniversal](https://learn.microsoft.com/en-us/javascript/api/word/word.shadinguniversal?view=word-js-preview)
        *   [ShadowFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.shadowformat?view=word-js-preview)
        *   [Shape](https://learn.microsoft.com/en-us/javascript/api/word/word.shape?view=word-js-preview)
        *   [ShapeCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.shapecollection?view=word-js-preview)
        *   [ShapeFill](https://learn.microsoft.com/en-us/javascript/api/word/word.shapefill?view=word-js-preview)
        *   [ShapeGroup](https://learn.microsoft.com/en-us/javascript/api/word/word.shapegroup?view=word-js-preview)
        *   [ShapeTextWrap](https://learn.microsoft.com/en-us/javascript/api/word/word.shapetextwrap?view=word-js-preview)
        *   [Source](https://learn.microsoft.com/en-us/javascript/api/word/word.source?view=word-js-preview)
        *   [SourceCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.sourcecollection?view=word-js-preview)
        *   [Style](https://learn.microsoft.com/en-us/javascript/api/word/word.style?view=word-js-preview)
        *   [StyleCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.stylecollection?view=word-js-preview)
        *   [Table](https://learn.microsoft.com/en-us/javascript/api/word/word.table?view=word-js-preview)
        *   [TableAutoFormatOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tableautoformatoptions?view=word-js-preview)
        *   [TableBorder](https://learn.microsoft.com/en-us/javascript/api/word/word.tableborder?view=word-js-preview)
        *   [TableCell](https://learn.microsoft.com/en-us/javascript/api/word/word.tablecell?view=word-js-preview)
        *   [TableCellCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tablecellcollection?view=word-js-preview)
        *   [TableCellCollectionSplitOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tablecellcollectionsplitoptions?view=word-js-preview)
        *   [TableCellFormulaOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tablecellformulaoptions?view=word-js-preview)
        *   [TableCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tablecollection?view=word-js-preview)
        *   [TableColumn](https://learn.microsoft.com/en-us/javascript/api/word/word.tablecolumn?view=word-js-preview)
        *   [TableColumnCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tablecolumncollection?view=word-js-preview)
        *   [TableConvertToTextOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tableconverttotextoptions?view=word-js-preview)
        *   [TableOfAuthorities](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofauthorities?view=word-js-preview)
        *   [TableOfAuthoritiesAddOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofauthoritiesaddoptions?view=word-js-preview)
        *   [TableOfAuthoritiesCategory](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofauthoritiescategory?view=word-js-preview)
        *   [TableOfAuthoritiesCategoryCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofauthoritiescategorycollection?view=word-js-preview)
        *   [TableOfAuthoritiesCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofauthoritiescollection?view=word-js-preview)
        *   [TableOfAuthoritiesMarkCitationOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofauthoritiesmarkcitationoptions?view=word-js-preview)
        *   [TableOfContents](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofcontents?view=word-js-preview)
        *   [TableOfContentsAddOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofcontentsaddoptions?view=word-js-preview)
        *   [TableOfContentsCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofcontentscollection?view=word-js-preview)
        *   [TableOfContentsMarkEntryOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofcontentsmarkentryoptions?view=word-js-preview)
        *   [TableOfFigures](https://learn.microsoft.com/en-us/javascript/api/word/word.tableoffigures?view=word-js-preview)
        *   [TableOfFiguresAddOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tableoffiguresaddoptions?view=word-js-preview)
        *   [TableOfFiguresCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tableoffigurescollection?view=word-js-preview)
        *   [TableRow](https://learn.microsoft.com/en-us/javascript/api/word/word.tablerow?view=word-js-preview)
        *   [TableRowCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tablerowcollection?view=word-js-preview)
        *   [TableSortOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tablesortoptions?view=word-js-preview)
        *   [TableStyle](https://learn.microsoft.com/en-us/javascript/api/word/word.tablestyle?view=word-js-preview)
        *   [TabStop](https://learn.microsoft.com/en-us/javascript/api/word/word.tabstop?view=word-js-preview)
        *   [TabStopAddOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tabstopaddoptions?view=word-js-preview)
        *   [TabStopCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tabstopcollection?view=word-js-preview)
        *   [Template](https://learn.microsoft.com/en-us/javascript/api/word/word.template?view=word-js-preview)
        *   [TemplateCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.templatecollection?view=word-js-preview)
        *   [TextColumn](https://learn.microsoft.com/en-us/javascript/api/word/word.textcolumn?view=word-js-preview)
        *   [TextColumnAddOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.textcolumnaddoptions?view=word-js-preview)
        *   [TextColumnCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.textcolumncollection?view=word-js-preview)
        *   [TextFrame](https://learn.microsoft.com/en-us/javascript/api/word/word.textframe?view=word-js-preview)
        *   [ThreeDimensionalFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.threedimensionalformat?view=word-js-preview)
        *   [TrackedChange](https://learn.microsoft.com/en-us/javascript/api/word/word.trackedchange?view=word-js-preview)
        *   [TrackedChangeCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.trackedchangecollection?view=word-js-preview)
        *   [View](https://learn.microsoft.com/en-us/javascript/api/word/word.view?view=word-js-preview)
        *   [WebSettings](https://learn.microsoft.com/en-us/javascript/api/word/word.websettings?view=word-js-preview)
        *   [Window](https://learn.microsoft.com/en-us/javascript/api/word/word.window?view=word-js-preview)
        *   [WindowCloseOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.windowcloseoptions?view=word-js-preview)
        *   [WindowCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.windowcollection?view=word-js-preview)
        *   [WindowPageScrollOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.windowpagescrolloptions?view=word-js-preview)
        *   [WindowScrollOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.windowscrolloptions?view=word-js-preview)
        *   [XmlMapping](https://learn.microsoft.com/en-us/javascript/api/word/word.xmlmapping?view=word-js-preview)
        *   [XmlNode](https://learn.microsoft.com/en-us/javascript/api/word/word.xmlnode?view=word-js-preview)
        *   [XmlNodeCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.xmlnodecollection?view=word-js-preview)
        *   [XmlNodeSetValidationErrorOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.xmlnodesetvalidationerroroptions?view=word-js-preview)
        *   [XmlSetMappingOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.xmlsetmappingoptions?view=word-js-preview)

    *   Common APIs

*   Add-in only manifest reference
*   Requirement sets

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/?view=word-js-preview "Learn")
2.   [API reference](https://learn.microsoft.com/en-us/javascript/api/overview?view=word-js-preview "API reference")
3.   [Word](https://learn.microsoft.com/en-us/javascript/api/word?view=word-js-preview "Word")

1.   [Learn](https://learn.microsoft.com/en-us/?view=word-js-preview)
2.   [API reference](https://learn.microsoft.com/en-us/javascript/api/overview?view=word-js-preview)
3.   [Word](https://learn.microsoft.com/en-us/javascript/api/word?view=word-js-preview)

Ask Learn Ask Learn

Reading mode Table of contents[Read in English](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-preview)Add to Collections Add to plan[Edit](https://learn.microsoft.com/en-us/javascript/api/word/word.font)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/javascript/api/word/word.font#) or [changing directories](https://learn.microsoft.com/en-us/javascript/api/word/word.font).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/javascript/api/word/word.font).

# Word.Font class

Package:[word](https://learn.microsoft.com/en-us/javascript/api/word)

## In this article

1.   [Remarks](https://learn.microsoft.com/en-us/javascript/api/word/word.font#remarks)
2.   [Properties](https://learn.microsoft.com/en-us/javascript/api/word/word.font#properties)
3.   [Methods](https://learn.microsoft.com/en-us/javascript/api/word/word.font#methods)
4.   [Property Details](https://learn.microsoft.com/en-us/javascript/api/word/word.font#property-details)
5.   [Method Details](https://learn.microsoft.com/en-us/javascript/api/word/word.font#method-details)

Represents a font.

Extends

[OfficeExtension.ClientObject](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientobject)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#remarks)
## Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#used-by)
#### Used by

*   [Word.Body](https://learn.microsoft.com/en-us/javascript/api/word/word.body): [font](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-font-member)
*   [Word.ConditionalStyle](https://learn.microsoft.com/en-us/javascript/api/word/word.conditionalstyle): [font](https://learn.microsoft.com/en-us/javascript/api/word/word.conditionalstyle#word-word-conditionalstyle-font-member)
*   [Word.ContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol): [font](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-font-member)
*   [Word.List](https://learn.microsoft.com/en-us/javascript/api/word/word.list): [getLevelFont](https://learn.microsoft.com/en-us/javascript/api/word/word.list#word-word-list-getlevelfont-member(1))
*   [Word.ListLevel](https://learn.microsoft.com/en-us/javascript/api/word/word.listlevel): [font](https://learn.microsoft.com/en-us/javascript/api/word/word.listlevel#word-word-listlevel-font-member)
*   [Word.Paragraph](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph): [font](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-font-member)
*   [Word.Range](https://learn.microsoft.com/en-us/javascript/api/word/word.range): [font](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-font-member)
*   [Word.Selection](https://learn.microsoft.com/en-us/javascript/api/word/word.selection): [font](https://learn.microsoft.com/en-us/javascript/api/word/word.selection#word-word-selection-font-member)
*   [Word.Style](https://learn.microsoft.com/en-us/javascript/api/word/word.style): [font](https://learn.microsoft.com/en-us/javascript/api/word/word.style#word-word-style-font-member)
*   [Word.Table](https://learn.microsoft.com/en-us/javascript/api/word/word.table): [font](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-font-member)
*   [Word.TableRow](https://learn.microsoft.com/en-us/javascript/api/word/word.tablerow): [font](https://learn.microsoft.com/en-us/javascript/api/word/word.tablerow#word-word-tablerow-font-member)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#examples)
#### Examples

 TypeScript 

Copy

```TypeScript
// Change the font color
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Create a range proxy object for the current selection.
    const selection = context.document.getSelection();

    // Queue a command to change the font color of the current selection.
    selection.font.color = 'blue';

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('The font color of the selection has been changed.');
});
```

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#properties)
## Properties

Expand table

[all Caps](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-allcaps-member)Specifies whether the font is formatted as all capital letters, which makes lowercase letters appear as uppercase letters. The possible values are as follows:

*   `true`: All the text has the **All Caps** attribute.

*   `false`: None of the text has the **All Caps** attribute.

*   `null`: Returned if some, but not all, of the text has the **All Caps** attribute.
[bold](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-bold-member)Specifies whether the font is bold. `true` if the font is formatted as bold, otherwise, `false`.
[bold Bidirectional](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-boldbidirectional-member)Specifies whether the font is formatted as bold in a right-to-left language document. The possible values are as follows:

*   `true`: All the text is bold.

*   `false`: None of the text is bold.

*   `null`: Returned if some, but not all, of the text is bold.
[borders](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-borders-member)Returns a `BorderUniversalCollection` object that represents all the borders for the font.
[color](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-color-member)Specifies the color for the font. You can provide the value in the '#RRGGBB' format or the color name.
[color Index](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-colorindex-member)Specifies a `ColorIndex` value that represents the color for the font.
[color Index Bidirectional](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-colorindexbidirectional-member)Specifies the color for the `Font` object in a right-to-left language document.
[context](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-context-member)The request context associated with the object. This connects the add-in's process to the Office host application's process.
[contextual Alternates](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-contextualalternates-member)Specifies whether contextual alternates are enabled for the font.
[diacritic Color](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-diacriticcolor-member)Specifies the color to be used for diacritics for the `Font` object. You can provide the value in the '#RRGGBB' format.
[disable Character Space Grid](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-disablecharacterspacegrid-member)Specifies whether Microsoft Word ignores the number of characters per line for the corresponding `Font` object.
[double Strike Through](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-doublestrikethrough-member)Specifies whether the font has a double strikethrough. `true` if the font is formatted as double strikethrough text, otherwise, `false`.
[emboss](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-emboss-member)Specifies whether the font is formatted as embossed. The possible values are as follows:

*   `true`: All the text is embossed.

*   `false`: None of the text is embossed.

*   `null`: Returned if some, but not all, of the text is embossed.
[emphasis Mark](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-emphasismark-member)Specifies an `EmphasisMark` value that represents the emphasis mark for a character or designated character string.
[engrave](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-engrave-member)Specifies whether the font is formatted as engraved. The possible values are as follows:

*   `true`: All the text is engraved.

*   `false`: None of the text is engraved.

*   `null`: Returned if some, but not all, of the text is engraved.
[fill](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-fill-member)Returns a `FillFormat` object that contains fill formatting properties for the font used by the range of text.
[glow](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-glow-member)Returns a `GlowFormat` object that represents the glow formatting for the font used by the range of text.
[hidden](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-hidden-member)Specifies whether the font is tagged as hidden. `true` if the font is formatted as hidden text, otherwise, `false`.
[highlight Color](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-highlightcolor-member)Specifies the highlight color. To set it, use a value either in the '#RRGGBB' format or the color name. To remove highlight color, set it to `null`. The returned highlight color can be in the '#RRGGBB' format, an empty string for mixed highlight colors, or `null` for no highlight color. Note: Only the default highlight colors are available in Office for Windows Desktop. These are "Yellow", "Lime", "Turquoise", "Pink", "Blue", "Red", "DarkBlue", "Teal", "Green", "Purple", "DarkRed", "Olive", "Gray", "LightGray", and "Black". When the add-in runs in Office for Windows Desktop, any other color is converted to the closest color when applied to the font.
[italic](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-italic-member)Specifies whether the font is italicized. `true` if the font is italicized, otherwise, `false`.
[italic Bidirectional](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-italicbidirectional-member)Specifies whether the font is italicized in a right-to-left language document. The possible values are as follows:

*   `true`: All the text is italicized.

*   `false`: None of the text is italicized.

*   `null`: Returned if some, but not all, of the text is italicized.
[kerning](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-kerning-member)Specifies the minimum font size for which Microsoft Word will adjust kerning automatically.
[ligature](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-ligature-member)Specifies the ligature setting for the `Font` object.
[line](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-line-member)Returns a `LineFormat` object that specifies the formatting for a line.
[name](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-name-member)Specifies the name of the font.
[name Ascii](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-nameascii-member)Specifies the font used for Latin text (characters with character codes from 0 (zero) through 127).
[name Bidirectional](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-namebidirectional-member)Specifies the font name in a right-to-left language document.
[name Far East](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-namefareast-member)Specifies the East Asian font name.
[name Other](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-nameother-member)Specifies the font used for characters with codes from 128 through 255.
[number Form](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-numberform-member)Specifies the number form setting for an OpenType font.
[number Spacing](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-numberspacing-member)Specifies the number spacing setting for the font.
[outline](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-outline-member)Specifies if the font is formatted as outlined. The possible values are as follows:

*   `true`: All the text is outlined.

*   `false`: None of the text is outlined.

*   `null`: Returned if some, but not all, of the text is outlined.
[position](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-position-member)Specifies the position of text (in points) relative to the base line.
[reflection](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-reflection-member)Returns a `ReflectionFormat` object that represents the reflection formatting for a shape.
[scaling](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-scaling-member)Specifies the scaling percentage applied to the font.
[shadow](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-shadow-member)Specifies if the font is formatted as shadowed. The possible values are as follows:

*   `true`: All the text is shadowed.

*   `false`: None of the text is shadowed.

*   `null`: Returned if some, but not all, of the text is shadowed.
[size](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-size-member)Specifies the font size in points.
[size Bidirectional](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-sizebidirectional-member)Specifies the font size in points for right-to-left text.
[small Caps](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-smallcaps-member)Specifies whether the font is formatted as small caps, which makes lowercase letters appear as small uppercase letters. The possible values are as follows:

*   `true`: All the text has the **Small Caps** attribute.

*   `false`: None of the text has the **Small Caps** attribute.

*   `null`: Returned if some, but not all, of the text has the **Small Caps** attribute.
[spacing](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-spacing-member)Specifies the spacing between characters.
[strike Through](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-strikethrough-member)Specifies whether the font has a strikethrough. `true` if the font is formatted as strikethrough text, otherwise, `false`.
[stylistic Set](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-stylisticset-member)Specifies the stylistic set for the font.
[subscript](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-subscript-member)Specifies whether the font is a subscript. `true` if the font is formatted as subscript, otherwise, `false`.
[superscript](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-superscript-member)Specifies whether the font is a superscript. `true` if the font is formatted as superscript, otherwise, `false`.
[text Color](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-textcolor-member)Returns a `ColorFormat` object that represents the color for the font.
[text Shadow](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-textshadow-member)Returns a `ShadowFormat` object that specifies the shadow formatting for the font.
[three Dimensional Format](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-threedimensionalformat-member)Returns a `ThreeDimensionalFormat` object that contains 3-dimensional (3D) effect formatting properties for the font.
[underline](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-underline-member)Specifies the font's underline type. `none` if the font isn't underlined.
[underline Color](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-underlinecolor-member)Specifies the color of the underline for the `Font` object. You can provide the value in the '#RRGGBB' format.

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#methods)
## Methods

Expand table

[decrease Font Size()](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-decreasefontsize-member(1))Decreases the font size to the next available size.
[increase Font Size()](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-increasefontsize-member(1))Increases the font size to the next available size.
[load(options)](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-load-member(1))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[load(property Names)](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-load-member(2))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[load(property Names And Paths)](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-load-member(3))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[reset()](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-reset-member(1))Removes manual character formatting.
[set(properties, options)](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-set-member(1))Sets multiple properties of an object at the same time. You can pass either a plain object with the appropriate properties, or another API object of the same type.
[set(properties)](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-set-member(2))Sets multiple properties on the object at the same time, based on an existing loaded object.
[set AsTemplate Default()](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-setastemplatedefault-member(1))Sets the specified font formatting as the default for the active document and all new documents based on the active template.
[toJSON()](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-tojson-member(1))Overrides the JavaScript `toJSON()` method in order to provide more useful output when an API object is passed to `JSON.stringify()`. (`JSON.stringify`, in turn, calls the `toJSON` method of the object that's passed to it.) Whereas the original `Word.Font` object is an API object, the `toJSON` method returns a plain JavaScript object (typed as `Word.Interfaces.FontData`) that contains shallow copies of any loaded child properties from the original object.
[track()](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-track-member(1))Track the object for automatic adjustment based on surrounding changes in the document. This call is a shorthand for [context.trackedObjects.add(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). If you're using this object across `.sync` calls and outside the sequential execution of a ".run" batch, and get an "InvalidObjectPath" error when setting a property or invoking a method on the object, you need to add the object to the tracked object collection when the object was first created. If this object is part of a collection, you should also track the parent collection.
[untrack()](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-untrack-member(1))Release the memory associated with this object, if it has previously been tracked. This call is shorthand for [context.trackedObjects.remove(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). Having many tracked objects slows down the host application, so please remember to free any objects you add, once you're done using them. You'll need to call `context.sync()` before the memory release takes effect.

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#property-details)
## Property Details

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-allcaps-member)
### all Caps

Specifies whether the font is formatted as all capital letters, which makes lowercase letters appear as uppercase letters. The possible values are as follows:

*   `true`: All the text has the **All Caps** attribute.

*   `false`: None of the text has the **All Caps** attribute.

*   `null`: Returned if some, but not all, of the text has the **All Caps** attribute.

 TypeScript 

Copy

```typescript
allCaps: boolean;
```

#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-bold-member)
### bold

Specifies whether the font is bold. `true` if the font is formatted as bold, otherwise, `false`.

 TypeScript 

Copy

```typescript
bold: boolean;
```

#### Property Value

boolean

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

 TypeScript 

Copy

```TypeScript
// Bold format text
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Create a range proxy object for the current selection.
    const selection = context.document.getSelection();

    // Queue a command to make the current selection bold.
    selection.font.bold = true;

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('The selection is now bold.');
});
```

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-boldbidirectional-member)
### bold Bidirectional

Specifies whether the font is formatted as bold in a right-to-left language document. The possible values are as follows:

*   `true`: All the text is bold.

*   `false`: None of the text is bold.

*   `null`: Returned if some, but not all, of the text is bold.

 TypeScript 

Copy

```typescript
boldBidirectional: boolean;
```

#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-borders-member)
### borders

Returns a `BorderUniversalCollection` object that represents all the borders for the font.

 TypeScript 

Copy

```typescript
readonly borders: Word.BorderUniversalCollection;
```

#### Property Value

[Word.BorderUniversalCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.borderuniversalcollection)

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-color-member)
### color

Specifies the color for the font. You can provide the value in the '#RRGGBB' format or the color name.

 TypeScript 

Copy

```typescript
color: string;
```

#### Property Value

string

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

 TypeScript 

Copy

```TypeScript
// Change the font color
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Create a range proxy object for the current selection.
    const selection = context.document.getSelection();

    // Queue a command to change the font color of the current selection.
    selection.font.color = 'blue';

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('The font color of the selection has been changed.');
});
```

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-colorindex-member)
### color Index

Specifies a `ColorIndex` value that represents the color for the font.

 TypeScript 

Copy

```typescript
colorIndex: Word.ColorIndex | "Auto" | "Black" | "Blue" | "Turquoise" | "BrightGreen" | "Pink" | "Red" | "Yellow" | "White" | "DarkBlue" | "Teal" | "Green" | "Violet" | "DarkRed" | "DarkYellow" | "Gray50" | "Gray25" | "ClassicRed" | "ClassicBlue" | "ByAuthor";
```

#### Property Value

[Word.ColorIndex](https://learn.microsoft.com/en-us/javascript/api/word/word.colorindex) | "Auto" | "Black" | "Blue" | "Turquoise" | "BrightGreen" | "Pink" | "Red" | "Yellow" | "White" | "DarkBlue" | "Teal" | "Green" | "Violet" | "DarkRed" | "DarkYellow" | "Gray50" | "Gray25" | "ClassicRed" | "ClassicBlue" | "ByAuthor"

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-colorindexbidirectional-member)
### color Index Bidirectional

Specifies the color for the `Font` object in a right-to-left language document.

 TypeScript 

Copy

```typescript
colorIndexBidirectional: Word.ColorIndex | "Auto" | "Black" | "Blue" | "Turquoise" | "BrightGreen" | "Pink" | "Red" | "Yellow" | "White" | "DarkBlue" | "Teal" | "Green" | "Violet" | "DarkRed" | "DarkYellow" | "Gray50" | "Gray25" | "ClassicRed" | "ClassicBlue" | "ByAuthor";
```

#### Property Value

[Word.ColorIndex](https://learn.microsoft.com/en-us/javascript/api/word/word.colorindex) | "Auto" | "Black" | "Blue" | "Turquoise" | "BrightGreen" | "Pink" | "Red" | "Yellow" | "White" | "DarkBlue" | "Teal" | "Green" | "Violet" | "DarkRed" | "DarkYellow" | "Gray50" | "Gray25" | "ClassicRed" | "ClassicBlue" | "ByAuthor"

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-context-member)
### context

The request context associated with the object. This connects the add-in's process to the Office host application's process.

 TypeScript 

Copy

```typescript
context: RequestContext;
```

#### Property Value

[Word.RequestContext](https://learn.microsoft.com/en-us/javascript/api/word/word.requestcontext)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-contextualalternates-member)
### contextual Alternates

Specifies whether contextual alternates are enabled for the font.

 TypeScript 

Copy

```typescript
contextualAlternates: boolean;
```

#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-diacriticcolor-member)
### diacritic Color

Specifies the color to be used for diacritics for the `Font` object. You can provide the value in the '#RRGGBB' format.

 TypeScript 

Copy

```typescript
diacriticColor: string;
```

#### Property Value

string

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-disablecharacterspacegrid-member)
### disable Character Space Grid

Specifies whether Microsoft Word ignores the number of characters per line for the corresponding `Font` object.

 TypeScript 

Copy

```typescript
disableCharacterSpaceGrid: boolean;
```

#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-doublestrikethrough-member)
### double Strike Through

Specifies whether the font has a double strikethrough. `true` if the font is formatted as double strikethrough text, otherwise, `false`.

 TypeScript 

Copy

```typescript
doubleStrikeThrough: boolean;
```

#### Property Value

boolean

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-emboss-member)
### emboss

Specifies whether the font is formatted as embossed. The possible values are as follows:

*   `true`: All the text is embossed.

*   `false`: None of the text is embossed.

*   `null`: Returned if some, but not all, of the text is embossed.

 TypeScript 

Copy

```typescript
emboss: boolean;
```

#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-emphasismark-member)
### emphasis Mark

Specifies an `EmphasisMark` value that represents the emphasis mark for a character or designated character string.

 TypeScript 

Copy

```typescript
emphasisMark: Word.EmphasisMark | "None" | "OverSolidCircle" | "OverComma" | "OverWhiteCircle" | "UnderSolidCircle";
```

#### Property Value

[Word.EmphasisMark](https://learn.microsoft.com/en-us/javascript/api/word/word.emphasismark) | "None" | "OverSolidCircle" | "OverComma" | "OverWhiteCircle" | "UnderSolidCircle"

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-engrave-member)
### engrave

Specifies whether the font is formatted as engraved. The possible values are as follows:

*   `true`: All the text is engraved.

*   `false`: None of the text is engraved.

*   `null`: Returned if some, but not all, of the text is engraved.

 TypeScript 

Copy

```typescript
engrave: boolean;
```

#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-fill-member)
### fill

Returns a `FillFormat` object that contains fill formatting properties for the font used by the range of text.

 TypeScript 

Copy

```typescript
readonly fill: Word.FillFormat;
```

#### Property Value

[Word.FillFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.fillformat)

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-glow-member)
### glow

Returns a `GlowFormat` object that represents the glow formatting for the font used by the range of text.

 TypeScript 

Copy

```typescript
readonly glow: Word.GlowFormat;
```

#### Property Value

[Word.GlowFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.glowformat)

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-hidden-member)
### hidden

Specifies whether the font is tagged as hidden. `true` if the font is formatted as hidden text, otherwise, `false`.

 TypeScript 

Copy

```typescript
hidden: boolean;
```

#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-highlightcolor-member)
### highlight Color

Specifies the highlight color. To set it, use a value either in the '#RRGGBB' format or the color name. To remove highlight color, set it to `null`. The returned highlight color can be in the '#RRGGBB' format, an empty string for mixed highlight colors, or `null` for no highlight color. Note: Only the default highlight colors are available in Office for Windows Desktop. These are "Yellow", "Lime", "Turquoise", "Pink", "Blue", "Red", "DarkBlue", "Teal", "Green", "Purple", "DarkRed", "Olive", "Gray", "LightGray", and "Black". When the add-in runs in Office for Windows Desktop, any other color is converted to the closest color when applied to the font.

 TypeScript 

Copy

```typescript
highlightColor: string;
```

#### Property Value

string

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

 TypeScript 

Copy

```TypeScript
// Highlight selected text
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Create a range proxy object for the current selection.
    const selection = context.document.getSelection();

    // Queue a command to highlight the current selection.
    selection.font.highlightColor = '#FFFF00'; // Yellow

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('The selection has been highlighted.');
});
```

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-italic-member)
### italic

Specifies whether the font is italicized. `true` if the font is italicized, otherwise, `false`.

 TypeScript 

Copy

```typescript
italic: boolean;
```

#### Property Value

boolean

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-italicbidirectional-member)
### italic Bidirectional

Specifies whether the font is italicized in a right-to-left language document. The possible values are as follows:

*   `true`: All the text is italicized.

*   `false`: None of the text is italicized.

*   `null`: Returned if some, but not all, of the text is italicized.

 TypeScript 

Copy

```typescript
italicBidirectional: boolean;
```

#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-kerning-member)
### kerning

Specifies the minimum font size for which Microsoft Word will adjust kerning automatically.

 TypeScript 

Copy

```typescript
kerning: number;
```

#### Property Value

number

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-ligature-member)
### ligature

Specifies the ligature setting for the `Font` object.

 TypeScript 

Copy

```typescript
ligature: Word.Ligature | "None" | "Standard" | "Contextual" | "StandardContextual" | "Historical" | "StandardHistorical" | "ContextualHistorical" | "StandardContextualHistorical" | "Discretional" | "StandardDiscretional" | "ContextualDiscretional" | "StandardContextualDiscretional" | "HistoricalDiscretional" | "StandardHistoricalDiscretional" | "ContextualHistoricalDiscretional" | "All";
```

#### Property Value

[Word.Ligature](https://learn.microsoft.com/en-us/javascript/api/word/word.ligature) | "None" | "Standard" | "Contextual" | "StandardContextual" | "Historical" | "StandardHistorical" | "ContextualHistorical" | "StandardContextualHistorical" | "Discretional" | "StandardDiscretional" | "ContextualDiscretional" | "StandardContextualDiscretional" | "HistoricalDiscretional" | "StandardHistoricalDiscretional" | "ContextualHistoricalDiscretional" | "All"

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-line-member)
### line

Returns a `LineFormat` object that specifies the formatting for a line.

 TypeScript 

Copy

```typescript
readonly line: Word.LineFormat;
```

#### Property Value

[Word.LineFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.lineformat)

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-name-member)
### name

Specifies the name of the font.

 TypeScript 

Copy

```typescript
name: string;
```

#### Property Value

string

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

 TypeScript 

Copy

```TypeScript
// Change the font name
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Create a range proxy object for the current selection.
    const selection = context.document.getSelection();

    // Queue a command to change the current selection's font name.
    selection.font.name = 'Arial';

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('The font name has changed.');
});
```

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-nameascii-member)
### name Ascii

Specifies the font used for Latin text (characters with character codes from 0 (zero) through 127).

 TypeScript 

Copy

```typescript
nameAscii: string;
```

#### Property Value

string

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-namebidirectional-member)
### name Bidirectional

Specifies the font name in a right-to-left language document.

 TypeScript 

Copy

```typescript
nameBidirectional: string;
```

#### Property Value

string

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-namefareast-member)
### name Far East

Specifies the East Asian font name.

 TypeScript 

Copy

```typescript
nameFarEast: string;
```

#### Property Value

string

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-nameother-member)
### name Other

Specifies the font used for characters with codes from 128 through 255.

 TypeScript 

Copy

```typescript
nameOther: string;
```

#### Property Value

string

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-numberform-member)
### number Form

Specifies the number form setting for an OpenType font.

 TypeScript 

Copy

```typescript
numberForm: Word.NumberForm | "Default" | "Lining" | "OldStyle";
```

#### Property Value

[Word.NumberForm](https://learn.microsoft.com/en-us/javascript/api/word/word.numberform) | "Default" | "Lining" | "OldStyle"

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-numberspacing-member)
### number Spacing

Specifies the number spacing setting for the font.

 TypeScript 

Copy

```typescript
numberSpacing: Word.NumberSpacing | "Default" | "Proportional" | "Tabular";
```

#### Property Value

[Word.NumberSpacing](https://learn.microsoft.com/en-us/javascript/api/word/word.numberspacing) | "Default" | "Proportional" | "Tabular"

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-outline-member)
### outline

Specifies if the font is formatted as outlined. The possible values are as follows:

*   `true`: All the text is outlined.

*   `false`: None of the text is outlined.

*   `null`: Returned if some, but not all, of the text is outlined.

 TypeScript 

Copy

```typescript
outline: boolean;
```

#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-position-member)
### position

Specifies the position of text (in points) relative to the base line.

 TypeScript 

Copy

```typescript
position: number;
```

#### Property Value

number

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-reflection-member)
### reflection

Returns a `ReflectionFormat` object that represents the reflection formatting for a shape.

 TypeScript 

Copy

```typescript
readonly reflection: Word.ReflectionFormat;
```

#### Property Value

[Word.ReflectionFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.reflectionformat)

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-scaling-member)
### scaling

Specifies the scaling percentage applied to the font.

 TypeScript 

Copy

```typescript
scaling: number;
```

#### Property Value

number

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-shadow-member)
### shadow

Specifies if the font is formatted as shadowed. The possible values are as follows:

*   `true`: All the text is shadowed.

*   `false`: None of the text is shadowed.

*   `null`: Returned if some, but not all, of the text is shadowed.

 TypeScript 

Copy

```typescript
shadow: boolean;
```

#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-size-member)
### size

Specifies the font size in points.

 TypeScript 

Copy

```typescript
size: number;
```

#### Property Value

number

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

 TypeScript 

Copy

```TypeScript
// Change the font size
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Create a range proxy object for the current selection.
    const selection = context.document.getSelection();

    // Queue a command to change the current selection's font size.
    selection.font.size = 20;

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('The font size has changed.');
});
```

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-sizebidirectional-member)
### size Bidirectional

Specifies the font size in points for right-to-left text.

 TypeScript 

Copy

```typescript
sizeBidirectional: number;
```

#### Property Value

number

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-smallcaps-member)
### small Caps

Specifies whether the font is formatted as small caps, which makes lowercase letters appear as small uppercase letters. The possible values are as follows:

*   `true`: All the text has the **Small Caps** attribute.

*   `false`: None of the text has the **Small Caps** attribute.

*   `null`: Returned if some, but not all, of the text has the **Small Caps** attribute.

 TypeScript 

Copy

```typescript
smallCaps: boolean;
```

#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-spacing-member)
### spacing

Specifies the spacing between characters.

 TypeScript 

Copy

```typescript
spacing: number;
```

#### Property Value

number

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-strikethrough-member)
### strike Through

Specifies whether the font has a strikethrough. `true` if the font is formatted as strikethrough text, otherwise, `false`.

 TypeScript 

Copy

```typescript
strikeThrough: boolean;
```

#### Property Value

boolean

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

 TypeScript 

Copy

```TypeScript
// Strike format text
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Create a range proxy object for the current selection.
    const selection = context.document.getSelection();

    // Queue a command to strikethrough the font of the current selection.
    selection.font.strikeThrough = true;

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('The selection now has a strikethrough.');
});
```

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-stylisticset-member)
### stylistic Set

Specifies the stylistic set for the font.

 TypeScript 

Copy

```typescript
stylisticSet: Word.StylisticSet | "Default" | "Set01" | "Set02" | "Set03" | "Set04" | "Set05" | "Set06" | "Set07" | "Set08" | "Set09" | "Set10" | "Set11" | "Set12" | "Set13" | "Set14" | "Set15" | "Set16" | "Set17" | "Set18" | "Set19" | "Set20";
```

#### Property Value

[Word.StylisticSet](https://learn.microsoft.com/en-us/javascript/api/word/word.stylisticset) | "Default" | "Set01" | "Set02" | "Set03" | "Set04" | "Set05" | "Set06" | "Set07" | "Set08" | "Set09" | "Set10" | "Set11" | "Set12" | "Set13" | "Set14" | "Set15" | "Set16" | "Set17" | "Set18" | "Set19" | "Set20"

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-subscript-member)
### subscript

Specifies whether the font is a subscript. `true` if the font is formatted as subscript, otherwise, `false`.

 TypeScript 

Copy

```typescript
subscript: boolean;
```

#### Property Value

boolean

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-superscript-member)
### superscript

Specifies whether the font is a superscript. `true` if the font is formatted as superscript, otherwise, `false`.

 TypeScript 

Copy

```typescript
superscript: boolean;
```

#### Property Value

boolean

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-textcolor-member)
### text Color

Returns a `ColorFormat` object that represents the color for the font.

 TypeScript 

Copy

```typescript
readonly textColor: Word.ColorFormat;
```

#### Property Value

[Word.ColorFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.colorformat)

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-textshadow-member)
### text Shadow

Returns a `ShadowFormat` object that specifies the shadow formatting for the font.

 TypeScript 

Copy

```typescript
readonly textShadow: Word.ShadowFormat;
```

#### Property Value

[Word.ShadowFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.shadowformat)

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-threedimensionalformat-member)
### three Dimensional Format

Returns a `ThreeDimensionalFormat` object that contains 3-dimensional (3D) effect formatting properties for the font.

 TypeScript 

Copy

```typescript
readonly threeDimensionalFormat: Word.ThreeDimensionalFormat;
```

#### Property Value

[Word.ThreeDimensionalFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.threedimensionalformat)

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-underline-member)
### underline

Specifies the font's underline type. `none` if the font isn't underlined.

 TypeScript 

Copy

```typescript
underline: Word.UnderlineType | "Mixed" | "None" | "Hidden" | "DotLine" | "Single" | "Word" | "Double" | "Thick" | "Dotted" | "DottedHeavy" | "DashLine" | "DashLineHeavy" | "DashLineLong" | "DashLineLongHeavy" | "DotDashLine" | "DotDashLineHeavy" | "TwoDotDashLine" | "TwoDotDashLineHeavy" | "Wave" | "WaveHeavy" | "WaveDouble";
```

#### Property Value

[Word.UnderlineType](https://learn.microsoft.com/en-us/javascript/api/word/word.underlinetype) | "Mixed" | "None" | "Hidden" | "DotLine" | "Single" | "Word" | "Double" | "Thick" | "Dotted" | "DottedHeavy" | "DashLine" | "DashLineHeavy" | "DashLineLong" | "DashLineLongHeavy" | "DotDashLine" | "DotDashLineHeavy" | "TwoDotDashLine" | "TwoDotDashLineHeavy" | "Wave" | "WaveHeavy" | "WaveDouble"

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

 TypeScript 

Copy

```TypeScript
// Underline format text
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Create a range proxy object for the current selection.
    const selection = context.document.getSelection();

    // Queue a command to underline the current selection.
    selection.font.underline = Word.UnderlineType.single;

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('The selection now has an underline style.');
});
```

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-underlinecolor-member)
### underline Color

Specifies the color of the underline for the `Font` object. You can provide the value in the '#RRGGBB' format.

 TypeScript 

Copy

```typescript
underlineColor: string;
```

#### Property Value

string

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#method-details)
## Method Details

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-decreasefontsize-member(1))
### decrease Font Size()

Decreases the font size to the next available size.

 TypeScript 

Copy

```typescript
decreaseFontSize(): void;
```

#### Returns

void

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-increasefontsize-member(1))
### increase Font Size()

Increases the font size to the next available size.

 TypeScript 

Copy

```typescript
increaseFontSize(): void;
```

#### Returns

void

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-load-member(1))
### load(options)

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

 TypeScript 

Copy

```typescript
load(options?: Word.Interfaces.FontLoadOptions): Word.Font;
```

#### Parameters

options[Word.Interfaces.FontLoadOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.interfaces.fontloadoptions)
Provides options for which properties of the object to load.

#### Returns

[Word.Font](https://learn.microsoft.com/en-us/javascript/api/word/word.font)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-load-member(2))
### load(property Names)

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

 TypeScript 

Copy

```typescript
load(propertyNames?: string | string[]): Word.Font;
```

#### Parameters

propertyNames
string | string[]

A comma-delimited string or an array of strings that specify the properties to load.

#### Returns

[Word.Font](https://learn.microsoft.com/en-us/javascript/api/word/word.font)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-load-member(3))
### load(property Names And Paths)

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

 TypeScript 

Copy

```typescript
load(propertyNamesAndPaths?: {
            select?: string;
            expand?: string;
        }): Word.Font;
```

#### Parameters

propertyNamesAndPaths
{ select?: string; expand?: string; }

`propertyNamesAndPaths.select` is a comma-delimited string that specifies the properties to load, and `propertyNamesAndPaths.expand` is a comma-delimited string that specifies the navigation properties to load.

#### Returns

[Word.Font](https://learn.microsoft.com/en-us/javascript/api/word/word.font)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-reset-member(1))
### reset()

Removes manual character formatting.

 TypeScript 

Copy

```typescript
reset(): void;
```

#### Returns

void

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-set-member(1))
### set(properties, options)

Sets multiple properties of an object at the same time. You can pass either a plain object with the appropriate properties, or another API object of the same type.

 TypeScript 

Copy

```typescript
set(properties: Interfaces.FontUpdateData, options?: OfficeExtension.UpdateOptions): void;
```

#### Parameters

properties[Word.Interfaces.FontUpdateData](https://learn.microsoft.com/en-us/javascript/api/word/word.interfaces.fontupdatedata)
A JavaScript object with properties that are structured isomorphically to the properties of the object on which the method is called.

options[OfficeExtension.UpdateOptions](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.updateoptions)
Provides an option to suppress errors if the properties object tries to set any read-only properties.

#### Returns

void

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-set-member(2))
### set(properties)

Sets multiple properties on the object at the same time, based on an existing loaded object.

 TypeScript 

Copy

```typescript
set(properties: Word.Font): void;
```

#### Parameters

properties[Word.Font](https://learn.microsoft.com/en-us/javascript/api/word/word.font)

#### Returns

void

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-setastemplatedefault-member(1))
### set AsTemplate Default()

Sets the specified font formatting as the default for the active document and all new documents based on the active template.

 TypeScript 

Copy

```typescript
setAsTemplateDefault(): void;
```

#### Returns

void

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-tojson-member(1))
### toJSON()

Overrides the JavaScript `toJSON()` method in order to provide more useful output when an API object is passed to `JSON.stringify()`. (`JSON.stringify`, in turn, calls the `toJSON` method of the object that's passed to it.) Whereas the original `Word.Font` object is an API object, the `toJSON` method returns a plain JavaScript object (typed as `Word.Interfaces.FontData`) that contains shallow copies of any loaded child properties from the original object.

 TypeScript 

Copy

```typescript
toJSON(): Word.Interfaces.FontData;
```

#### Returns

[Word.Interfaces.FontData](https://learn.microsoft.com/en-us/javascript/api/word/word.interfaces.fontdata)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-track-member(1))
### track()

Track the object for automatic adjustment based on surrounding changes in the document. This call is a shorthand for [context.trackedObjects.add(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). If you're using this object across `.sync` calls and outside the sequential execution of a ".run" batch, and get an "InvalidObjectPath" error when setting a property or invoking a method on the object, you need to add the object to the tracked object collection when the object was first created. If this object is part of a collection, you should also track the parent collection.

 TypeScript 

Copy

```typescript
track(): Word.Font;
```

#### Returns

[Word.Font](https://learn.microsoft.com/en-us/javascript/api/word/word.font)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.font#word-word-font-untrack-member(1))
### untrack()

Release the memory associated with this object, if it has previously been tracked. This call is shorthand for [context.trackedObjects.remove(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). Having many tracked objects slows down the host application, so please remember to free any objects you add, once you're done using them. You'll need to call `context.sync()` before the memory release takes effect.

 TypeScript 

Copy

```typescript
untrack(): Word.Font;
```

#### Returns

[Word.Font](https://learn.microsoft.com/en-us/javascript/api/word/word.font)

 Collaborate with us on GitHub 

 The source for this content can be found on GitHub, where you can also create and review issues and pull requests. For more information, see [our contributor guide](https://github.com/OfficeDev/office-js-docs-reference/blob/main/Contributing.md). 

Office Add-ins feedback

Office Add-ins is an open source project. Select a link to provide feedback:

[Open a documentation issue](https://github.com/OfficeDev/office-js-docs-reference/issues/new?template=3_customer-feedback.yml&pageUrl=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fjavascript%2Fapi%2Fword%2Fword.font%3Fview%3Dword-js-preview&pageQueryParams=%3Fview%3Dword-js-preview&contentSourceUrl=https%3A%2F%2Fgithub.com%2FOfficeDev%2Foffice-js-docs-reference%2Fblob%2Flive%2Fdocs%2Fdocs-ref-autogen%2Fword%2Fword%2Fword.font.yml&documentVersionIndependentId=f575190f-193a-48be-18ee-2faf518b09e3&platformId=c666d827-06eb-6559-1f31-ea5bc9bdfd6d&feedback=%0A%0A%5BEnter+feedback+here%5D%0A&author=%40o365devx&metadata=*+ID%3A+49f39e41-4ff1-131e-fa0e-52a4516c0c63%0A*+PlatformId%3A+c666d827-06eb-6559-1f31-ea5bc9bdfd6d+%0A*+Service%3A+**word**%0A*+Sub-service%3A+**add-ins**)[Provide product feedback](https://learn.microsoft.com/answers/tags/321/office-development)

* * *

## Feedback

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

## In this article

1.   [Remarks](https://learn.microsoft.com/en-us/javascript/api/word/word.font#remarks)
2.   [Properties](https://learn.microsoft.com/en-us/javascript/api/word/word.font#properties)
3.   [Methods](https://learn.microsoft.com/en-us/javascript/api/word/word.font#methods)
4.   [Property Details](https://learn.microsoft.com/en-us/javascript/api/word/word.font#property-details)
5.   [Method Details](https://learn.microsoft.com/en-us/javascript/api/word/word.font#method-details)

Was this page helpful?

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

## Ask Learn

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/javascript/api/word/word.font#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fjavascript%2Fapi%2Fword%2Fword.font%3Fview%3Dword-js-preview)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol
---
Title: Word.ContentControl class - Office Add-ins

URL Source: https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol

Markdown Content:
Represents a content control. Content controls are bounded and potentially labeled regions in a document that serve as containers for specific types of content. Individual content controls may contain contents such as images, tables, or paragraphs of formatted text. Currently, only rich text, plain text, checkbox, dropdown list, and combo box content controls are supported.

Extends

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

*   [Word.Body](https://learn.microsoft.com/en-us/javascript/api/word/word.body): [insertContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-insertcontentcontrol-member(1)), [parentContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-parentcontentcontrol-member), [parentContentControlOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-parentcontentcontrolornullobject-member)
*   [Word.ContentControlCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrolcollection): [getById](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrolcollection#word-word-contentcontrolcollection-getbyid-member(1)), [getByIdOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrolcollection#word-word-contentcontrolcollection-getbyidornullobject-member(1)), [getFirst](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrolcollection#word-word-contentcontrolcollection-getfirst-member(1)), [getFirstOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrolcollection#word-word-contentcontrolcollection-getfirstornullobject-member(1)), [getItem](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrolcollection#word-word-contentcontrolcollection-getitem-member(1)), [items](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrolcollection#word-word-contentcontrolcollection-items-member)
*   [Word.Field](https://learn.microsoft.com/en-us/javascript/api/word/word.field): [parentContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.field#word-word-field-parentcontentcontrol-member), [parentContentControlOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.field#word-word-field-parentcontentcontrolornullobject-member)
*   [Word.InlinePicture](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture): [insertContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-insertcontentcontrol-member(1)), [parentContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-parentcontentcontrol-member), [parentContentControlOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture#word-word-inlinepicture-parentcontentcontrolornullobject-member)
*   [Word.Paragraph](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph): [insertContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-insertcontentcontrol-member(1)), [parentContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-parentcontentcontrol-member), [parentContentControlOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph#word-word-paragraph-parentcontentcontrolornullobject-member)
*   [Word.Range](https://learn.microsoft.com/en-us/javascript/api/word/word.range): [insertContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-insertcontentcontrol-member(1)), [parentContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-parentcontentcontrol-member), [parentContentControlOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.range#word-word-range-parentcontentcontrolornullobject-member)
*   [Word.Table](https://learn.microsoft.com/en-us/javascript/api/word/word.table): [insertContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-insertcontentcontrol-member(1)), [parentContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-parentcontentcontrol-member), [parentContentControlOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.table#word-word-table-parentcontentcontrolornullobject-member)
*   [Word.TableRow](https://learn.microsoft.com/en-us/javascript/api/word/word.tablerow): [insertContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.tablerow#word-word-tablerow-insertcontentcontrol-member(1))

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {

    // Create a proxy object for the content controls collection.
    const contentControls = context.document.contentControls;

    // Queue a command to load the id property for all of the content controls.
    contentControls.load('id');

    // Synchronize the document state by executing the queued commands,
    // and return a promise to indicate task completion.
    await context.sync();
    if (contentControls.items.length === 0) {
        console.log('No content control found.');
    }
    else {
        // Queue a command to load the properties on the first content control.
        contentControls.items[0].load(  'appearance,' +
                                        'cannotDelete,' +
                                        'cannotEdit,' +
                                        'color,' +
                                        'id,' +
                                        'placeHolderText,' +
                                        'removeWhenEdited,' +
                                        'title,' +
                                        'text,' +
                                        'type,' +
                                        'style,' +
                                        'tag,' +
                                        'font/size,' +
                                        'font/name,' +
                                        'font/color');

        // Synchronize the document state by executing the queued commands,
        // and return a promise to indicate task completion.
        await context.sync();
        console.log('Property values of the first content control:' +
            '   ----- appearance: ' + contentControls.items[0].appearance +
            '   ----- cannotDelete: ' + contentControls.items[0].cannotDelete +
            '   ----- cannotEdit: ' + contentControls.items[0].cannotEdit +
            '   ----- color: ' + contentControls.items[0].color +
            '   ----- id: ' + contentControls.items[0].id +
            '   ----- placeHolderText: ' + contentControls.items[0].placeholderText +
            '   ----- removeWhenEdited: ' + contentControls.items[0].removeWhenEdited +
            '   ----- title: ' + contentControls.items[0].title +
            '   ----- text: ' + contentControls.items[0].text +
            '   ----- type: ' + contentControls.items[0].type +
            '   ----- style: ' + contentControls.items[0].style +
            '   ----- tag: ' + contentControls.items[0].tag +
            '   ----- font size: ' + contentControls.items[0].font.size +
            '   ----- font name: ' + contentControls.items[0].font.name +
            '   ----- font color: ' + contentControls.items[0].font.color);
    }
});
```

[appearance](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-appearance-member)Specifies the appearance of the content control. The value can be `boundingBox`, `tags`, or `hidden`.
[building Block Gallery Content Control](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-buildingblockgallerycontentcontrol-member)Gets the building block gallery-related data if the content control's [Word.ContentControlType](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontroltype) is `buildingBlockGallery`. It's `null` otherwise.
[cannot Delete](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-cannotdelete-member)Specifies whether the user can delete the content control. Mutually exclusive with `removeWhenEdited`.
[cannot Edit](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-cannotedit-member)Specifies whether the user can edit the contents of the content control.
[checkbox Content Control](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-checkboxcontentcontrol-member)Gets the data of the content control when its type is `checkBox`. It's `null` otherwise.
[color](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-color-member)Specifies the color of the content control. Color is specified in '#RRGGBB' format or by using the color name.
[combo Box Content Control](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-comboboxcontentcontrol-member)Gets the data of the content control when its type is `comboBox`. It's `null` otherwise.
[content Controls](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-contentcontrols-member)Gets the collection of `ContentControl` objects in the content control.
[context](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-context-member)The request context associated with the object. This connects the add-in's process to the Office host application's process.
[date Picker Content Control](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-datepickercontentcontrol-member)Gets the date picker-related data if the content control's [Word.ContentControlType](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontroltype) is `datePicker`. It's `null` otherwise.
[drop Down List Content Control](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-dropdownlistcontentcontrol-member)Gets the data of the content control when its type is `dropDownList`. It's `null` otherwise.
[endnotes](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-endnotes-member)Gets the collection of endnotes in the content control.
[fields](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-fields-member)Gets the collection of `Field` objects in the content control.
[font](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-font-member)Gets the text format of the content control. Use this to get and set font name, size, color, and other properties.
[footnotes](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-footnotes-member)Gets the collection of footnotes in the content control.
[group Content Control](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-groupcontentcontrol-member)Gets the group-related data if the content control's [Word.ContentControlType](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontroltype) is `group`. It's `null` otherwise.
[id](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-id-member)Gets an integer that represents the content control identifier.
[inline Pictures](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-inlinepictures-member)Gets the collection of `InlinePicture` objects in the content control. The collection doesn't include floating images.
[lists](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-lists-member)Gets the collection of `List` objects in the content control.
[paragraphs](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-paragraphs-member)Gets the collection of `Paragraph` objects in the content control.
[parent Body](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-parentbody-member)Gets the parent body of the content control.
[parent Content Control](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-parentcontentcontrol-member)Gets the content control that contains the content control. Throws an `ItemNotFound` error if there isn't a parent content control.
[parent Content Control OrNull Object](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-parentcontentcontrolornullobject-member)Gets the content control that contains the content control. If there isn't a parent content control, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[parent Table](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-parenttable-member)Gets the table that contains the content control. Throws an `ItemNotFound` error if it isn't contained in a table.
[parent Table Cell](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-parenttablecell-member)Gets the table cell that contains the content control. Throws an `ItemNotFound` error if it isn't contained in a table cell.
[parent Table Cell OrNull Object](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-parenttablecellornullobject-member)Gets the table cell that contains the content control. If it isn't contained in a table cell, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[parent Table OrNull Object](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-parenttableornullobject-member)Gets the table that contains the content control. If it isn't contained in a table, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[picture Content Control](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-picturecontentcontrol-member)Gets the picture-related data if the content control's [Word.ContentControlType](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontroltype) is `picture`. It's `null` otherwise.
[placeholder Text](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-placeholdertext-member)Specifies the placeholder text of the content control. Dimmed text will be displayed when the content control is empty.
[remove When Edited](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-removewhenedited-member)Specifies whether the content control is removed after it's edited. Mutually exclusive with `cannotDelete`.
[repeating Section Content Control](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-repeatingsectioncontentcontrol-member)Gets the repeating section-related data if the content control's [Word.ContentControlType](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontroltype) is `repeatingSection`. It's `null` otherwise.
[style](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-style-member)Specifies the style name for the content control. Use this property for custom styles and localized style names. To use the built-in styles that are portable between locales, see the `styleBuiltIn` property.
[style Built In](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-stylebuiltin-member)Specifies the built-in style name for the content control. Use this property for built-in styles that are portable between locales. To use custom styles or localized style names, see the `style` property.
[subtype](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-subtype-member)Gets the content control subtype. The subtype can be `richTextInline`, `richTextParagraphs`, `richTextTableCell`, `richTextTableRow` and `richTextTable` for rich text content controls, `plainTextInline` and `plainTextParagraph` for plain text content controls, `checkBox` for checkbox content controls, `dropDownList` for dropdown list content controls, `comboBox` for combo box content controls, `buildingBlockGallery` for building block gallery content controls, `datePicker` for date picker content controls, `repeatingSection` for repeating section content controls, `picture` for picture content controls, and `group` for group content controls.
[tables](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-tables-member)Gets the collection of `Table` objects in the content control.
[tag](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-tag-member)Specifies a tag to identify a content control.
[text](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-text-member)Gets the text of the content control.
[title](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-title-member)Specifies the title for a content control.
[type](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-type-member)Gets the content control type. Only rich text, plain text, check box, dropdown list, combo box, building block gallery, date picker, repeating section, picture, and group content controls are supported currently.
[xml Mapping](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-xmlmapping-member)Returns an `XmlMapping` object that represents the mapping of the content control to XML data in the data store of the document.

[clear()](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-clear-member(1))Clears the contents of the content control. The user can perform the undo operation on the cleared content.
[delete(keep Content)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-delete-member(1))Deletes the content control and its content. If `keepContent` is set to `true`, the content isn't deleted.
[get Comments()](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-getcomments-member(1))Gets comments associated with the content control.
[get Content Controls(options)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-getcontentcontrols-member(1))Gets the currently supported child content controls in this content control.
[get Html()](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-gethtml-member(1))Gets an HTML representation of the `ContentControl` object. When rendered in a web page or HTML viewer, the formatting will be a close, but not exact, match for of the formatting of the document. This method doesn't return the exact same HTML for the same document on different platforms (Windows, Mac, Word on the web, etc.). If you need exact fidelity, or consistency across platforms, use `ContentControl.getOoxml()` and convert the returned XML to HTML.
[get Ooxml()](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-getooxml-member(1))Gets the Office Open XML (OOXML) representation of the `ContentControl` object.
[get Range(range Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-getrange-member(1))Gets the whole content control, or the starting or ending point of the content control, as a range.
[get Reviewed Text(change Tracking Version)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-getreviewedtext-member(1))Gets reviewed text based on ChangeTrackingVersion selection.
[get Reviewed Text(change Tracking Version)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-getreviewedtext-member(2))Gets reviewed text based on ChangeTrackingVersion selection.
[get Text Ranges(ending Marks, trim Spacing)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-gettextranges-member(1))Gets the text ranges in the content control by using punctuation marks and other ending marks.
[get Tracked Changes()](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-gettrackedchanges-member(1))Gets the collection of the `TrackedChange` objects in the content control.
[insert Break(break Type, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-insertbreak-member(1))Inserts a break at the specified location in the main document. This method cannot be used with `richTextTable`, `richTextTableRow`, and `richTextTableCell` content controls.
[insert File From Base64(base64File, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-insertfilefrombase64-member(1))Inserts a document into the content control at the specified location.
[insert Html(html, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-inserthtml-member(1))Inserts HTML into the content control at the specified location.
[insert Inline Picture From Base64(base64Encoded Image, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-insertinlinepicturefrombase64-member(1))Inserts an inline picture into the content control at the specified location.
[insert Ooxml(ooxml, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-insertooxml-member(1))Inserts OOXML into the content control at the specified location.
[insert Paragraph(paragraph Text, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-insertparagraph-member(1))Inserts a paragraph at the specified location.
[insert Table(row Count, column Count, insert Location, values)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-inserttable-member(1))Inserts a table with the specified number of rows and columns into, or next to, a content control.
[insert Text(text, insert Location)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-inserttext-member(1))Inserts text into the content control at the specified location.
[load(options)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-load-member(1))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[load(property Names)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-load-member(2))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[load(property Names And Paths)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-load-member(3))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[reset State()](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-resetstate-member(1))Resets the state of the content control.
[search(search Text, search Options)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-search-member(1))Performs a search with the specified search options on the scope of the `ContentControl` object. The search results are a collection of `Range` objects.
[select(selection Mode)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-select-member(1))Selects the content control. This causes Word to scroll to the selection.
[select(selection Mode)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-select-member(2))Selects the content control. This causes Word to scroll to the selection.
[set(properties, options)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-set-member(1))Sets multiple properties of an object at the same time. You can pass either a plain object with the appropriate properties, or another API object of the same type.
[set(properties)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-set-member(2))Sets multiple properties on the object at the same time, based on an existing loaded object.
[set State(content Control State)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-setstate-member(1))Sets the state of the content control.
[set State(content Control State)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-setstate-member(2))Sets the state of the content control.
[split(delimiters, multi Paragraphs, trim Delimiters, trim Spacing)](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-split-member(1))Splits the content control into child ranges by using delimiters.
[toJSON()](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-tojson-member(1))Overrides the JavaScript `toJSON()` method in order to provide more useful output when an API object is passed to `JSON.stringify()`. (`JSON.stringify`, in turn, calls the `toJSON` method of the object that's passed to it.) Whereas the original `Word.ContentControl` object is an API object, the `toJSON` method returns a plain JavaScript object (typed as `Word.Interfaces.ContentControlData`) that contains shallow copies of any loaded child properties from the original object.
[track()](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-track-member(1))Track the object for automatic adjustment based on surrounding changes in the document. This call is a shorthand for [context.trackedObjects.add(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). If you're using this object across `.sync` calls and outside the sequential execution of a ".run" batch, and get an "InvalidObjectPath" error when setting a property or invoking a method on the object, you need to add the object to the tracked object collection when the object was first created. If this object is part of a collection, you should also track the parent collection.
[untrack()](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-untrack-member(1))Release the memory associated with this object, if it has previously been tracked. This call is shorthand for [context.trackedObjects.remove(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). Having many tracked objects slows down the host application, so please remember to free any objects you add, once you're done using them. You'll need to call `context.sync()` before the memory release takes effect.

[on Comment Added](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-oncommentadded-member)Occurs when new comments are added.
[on Comment Changed](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-oncommentchanged-member)Occurs when a comment or its reply is changed.
[on Comment Deselected](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-oncommentdeselected-member)Occurs when a comment is deselected.
[on Comment Selected](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-oncommentselected-member)Occurs when a comment is selected.
[on Data Changed](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-ondatachanged-member)Occurs when data within the content control are changed. To get the new text, load this content control in the handler. To get the old text, do not load it.
[on Deleted](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-ondeleted-member)Occurs when the content control is deleted. Do not load this content control in the handler, otherwise you won't be able to get its original properties.
[on Entered](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-onentered-member)Occurs when the content control is entered.
[on Exited](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-onexited-member)Occurs when the content control is exited, for example, when the cursor leaves the content control.
[on Selection Changed](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol#word-word-contentcontrol-onselectionchanged-member)Occurs when selection within the content control is changed.

Specifies the appearance of the content control. The value can be `boundingBox`, `tags`, or `hidden`.

`appearance: Word.ContentControlAppearance | "BoundingBox" | "Tags" | "Hidden";`
#### Property Value

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the building block gallery-related data if the content control's [Word.ContentControlType](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontroltype) is `buildingBlockGallery`. It's `null` otherwise.

`readonly buildingBlockGalleryContentControl: Word.BuildingBlockGalleryContentControl;`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies whether the user can delete the content control. Mutually exclusive with `removeWhenEdited`.

`cannotDelete: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies whether the user can edit the contents of the content control.

`cannotEdit: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the data of the content control when its type is `checkBox`. It's `null` otherwise.

`readonly checkboxContentControl: Word.CheckboxContentControl;`
#### Property Value

#### Remarks

[API set: WordApi 1.7](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/10-content-controls/insert-and-change-checkbox-content-control.yaml

// Toggles the isChecked property of the first checkbox content control found in the selection.
await Word.run(async (context) => {
  const selectedRange: Word.Range = context.document.getSelection();
  let selectedContentControl = selectedRange
    .getContentControls({
      types: [Word.ContentControlType.checkBox]
    })
    .getFirstOrNullObject();
  selectedContentControl.load("id,checkboxContentControl/isChecked");

  await context.sync();

  if (selectedContentControl.isNullObject) {
    const parentContentControl: Word.ContentControl = selectedRange.parentContentControl;
    parentContentControl.load("id,type,checkboxContentControl/isChecked");
    await context.sync();

    if (parentContentControl.isNullObject || parentContentControl.type !== Word.ContentControlType.checkBox) {
      console.warn("No checkbox content control is currently selected.");
      return;
    } else {
      selectedContentControl = parentContentControl;
    }
  }

  const isCheckedBefore = selectedContentControl.checkboxContentControl.isChecked;
  console.log("isChecked state before:", `id: ${selectedContentControl.id} ... isChecked: ${isCheckedBefore}`);
  selectedContentControl.checkboxContentControl.isChecked = !isCheckedBefore;
  selectedContentControl.load("id,checkboxContentControl/isChecked");
  await context.sync();

  console.log(
    "isChecked state after:",
    `id: ${selectedContentControl.id} ... isChecked: ${selectedContentControl.checkboxContentControl.isChecked}`
  );
});
```

Specifies the color of the content control. Color is specified in '#RRGGBB' format or by using the color name.

`color: string;`
#### Property Value

string

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the data of the content control when its type is `comboBox`. It's `null` otherwise.

`readonly comboBoxContentControl: Word.ComboBoxContentControl;`
#### Property Value

#### Remarks

[API set: WordApi 1.9](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/10-content-controls/insert-and-change-combo-box-content-control.yaml

// Adds the provided list item to the first combo box content control in the selection.
await Word.run(async (context) => {
  const listItemText = (document.getElementById("item-to-add") as HTMLInputElement).value.trim();
  const selectedRange: Word.Range = context.document.getSelection();
  let selectedContentControl = selectedRange
    .getContentControls({
      types: [Word.ContentControlType.comboBox]
    })
    .getFirstOrNullObject();
  selectedContentControl.load("id,comboBoxContentControl");
  await context.sync();

  if (selectedContentControl.isNullObject) {
    const parentContentControl: Word.ContentControl = selectedRange.parentContentControl;
    parentContentControl.load("id,type,comboBoxContentControl");
    await context.sync();

    if (parentContentControl.isNullObject || parentContentControl.type !== Word.ContentControlType.comboBox) {
      console.warn("No combo box content control is currently selected.");
      return;
    } else {
      selectedContentControl = parentContentControl;
    }
  }

  selectedContentControl.comboBoxContentControl.addListItem(listItemText);
  await context.sync();

  console.log(`List item added to control with ID ${selectedContentControl.id}: ${listItemText}`);
});
```

Gets the collection of `ContentControl` objects in the content control.

`readonly contentControls: Word.ContentControlCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

The request context associated with the object. This connects the add-in's process to the Office host application's process.

`context: RequestContext;`
#### Property Value

Gets the data of the content control when its type is `dropDownList`. It's `null` otherwise.

`readonly dropDownListContentControl: Word.DropDownListContentControl;`
#### Property Value

#### Remarks

[API set: WordApi 1.9](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/10-content-controls/insert-and-change-dropdown-list-content-control.yaml

// Adds the provided list item to the first dropdown list content control in the selection.
await Word.run(async (context) => {
  const listItemText = (document.getElementById("item-to-add") as HTMLInputElement).value.trim();
  const selectedRange: Word.Range = context.document.getSelection();
  let selectedContentControl = selectedRange
    .getContentControls({
      types: [Word.ContentControlType.dropDownList]
    })
    .getFirstOrNullObject();
  selectedContentControl.load("id,dropDownListContentControl");
  await context.sync();

  if (selectedContentControl.isNullObject) {
    const parentContentControl: Word.ContentControl = selectedRange.parentContentControl;
    parentContentControl.load("id,type,dropDownListContentControl");
    await context.sync();

    if (parentContentControl.isNullObject || parentContentControl.type !== Word.ContentControlType.dropDownList) {
      console.warn("No dropdown list content control is currently selected.");
      return;
    } else {
      selectedContentControl = parentContentControl;
    }
  }

  selectedContentControl.dropDownListContentControl.addListItem(listItemText);
  await context.sync();

  console.log(`List item added to control with ID ${selectedContentControl.id}: ${listItemText}`);
});
```

Gets the collection of endnotes in the content control.

`readonly endnotes: Word.NoteItemCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of `Field` objects in the content control.

`readonly fields: Word.FieldCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the text format of the content control. Use this to get and set font name, size, color, and other properties.

`readonly font: Word.Font;`
#### Property Value

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of footnotes in the content control.

`readonly footnotes: Word.NoteItemCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets an integer that represents the content control identifier.

`readonly id: number;`
#### Property Value

number

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of `InlinePicture` objects in the content control. The collection doesn't include floating images.

`readonly inlinePictures: Word.InlinePictureCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of `List` objects in the content control.

`readonly lists: Word.ListCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of `Paragraph` objects in the content control.

`readonly paragraphs: Word.ParagraphCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Important: For requirement sets 1.1 and 1.2, paragraphs in tables wholly contained within this content control aren't returned. From requirement set 1.3, paragraphs in such tables are also returned.

Gets the parent body of the content control.

`readonly parentBody: Word.Body;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the content control that contains the content control. Throws an `ItemNotFound` error if there isn't a parent content control.

`readonly parentContentControl: Word.ContentControl;`
#### Property Value

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the content control that contains the content control. If there isn't a parent content control, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`readonly parentContentControlOrNullObject: Word.ContentControl;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table that contains the content control. Throws an `ItemNotFound` error if it isn't contained in a table.

`readonly parentTable: Word.Table;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table cell that contains the content control. Throws an `ItemNotFound` error if it isn't contained in a table cell.

`readonly parentTableCell: Word.TableCell;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table cell that contains the content control. If it isn't contained in a table cell, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`readonly parentTableCellOrNullObject: Word.TableCell;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the table that contains the content control. If it isn't contained in a table, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

`readonly parentTableOrNullObject: Word.Table;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the placeholder text of the content control. Dimmed text will be displayed when the content control is empty.

`placeholderText: string;`
#### Property Value

string

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies whether the content control is removed after it's edited. Mutually exclusive with `cannotDelete`.

`removeWhenEdited: boolean;`
#### Property Value

boolean

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the repeating section-related data if the content control's [Word.ContentControlType](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontroltype) is `repeatingSection`. It's `null` otherwise.

`readonly repeatingSectionContentControl: Word.RepeatingSectionContentControl;`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the style name for the content control. Use this property for custom styles and localized style names. To use the built-in styles that are portable between locales, see the `styleBuiltIn` property.

`style: string;`
#### Property Value

string

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the built-in style name for the content control. Use this property for built-in styles that are portable between locales. To use custom styles or localized style names, see the `style` property.

`styleBuiltIn: Word.BuiltInStyleName | "Other" | "Normal" | "Heading1" | "Heading2" | "Heading3" | "Heading4" | "Heading5" | "Heading6" | "Heading7" | "Heading8" | "Heading9" | "Toc1" | "Toc2" | "Toc3" | "Toc4" | "Toc5" | "Toc6" | "Toc7" | "Toc8" | "Toc9" | "FootnoteText" | "Header" | "Footer" | "Caption" | "FootnoteReference" | "EndnoteReference" | "EndnoteText" | "Title" | "Subtitle" | "Hyperlink" | "Strong" | "Emphasis" | "NoSpacing" | "ListParagraph" | "Quote" | "IntenseQuote" | "SubtleEmphasis" | "IntenseEmphasis" | "SubtleReference" | "IntenseReference" | "BookTitle" | "Bibliography" | "TocHeading" | "TableGrid" | "PlainTable1" | "PlainTable2" | "PlainTable3" | "PlainTable4" | "PlainTable5" | "TableGridLight" | "GridTable1Light" | "GridTable1Light_Accent1" | "GridTable1Light_Accent2" | "GridTable1Light_Accent3" | "GridTable1Light_Accent4" | "GridTable1Light_Accent5" | "GridTable1Light_Accent6" | "GridTable2" | "GridTable2_Accent1" | "GridTable2_Accent2" | "GridTable2_Accent3" | "GridTable2_Accent4" | "GridTable2_Accent5" | "GridTable2_Accent6" | "GridTable3" | "GridTable3_Accent1" | "GridTable3_Accent2" | "GridTable3_Accent3" | "GridTable3_Accent4" | "GridTable3_Accent5" | "GridTable3_Accent6" | "GridTable4" | "GridTable4_Accent1" | "GridTable4_Accent2" | "GridTable4_Accent3" | "GridTable4_Accent4" | "GridTable4_Accent5" | "GridTable4_Accent6" | "GridTable5Dark" | "GridTable5Dark_Accent1" | "GridTable5Dark_Accent2" | "GridTable5Dark_Accent3" | "GridTable5Dark_Accent4" | "GridTable5Dark_Accent5" | "GridTable5Dark_Accent6" | "GridTable6Colorful" | "GridTable6Colorful_Accent1" | "GridTable6Colorful_Accent2" | "GridTable6Colorful_Accent3" | "GridTable6Colorful_Accent4" | "GridTable6Colorful_Accent5" | "GridTable6Colorful_Accent6" | "GridTable7Colorful" | "GridTable7Colorful_Accent1" | "GridTable7Colorful_Accent2" | "GridTable7Colorful_Accent3" | "GridTable7Colorful_Accent4" | "GridTable7Colorful_Accent5" | "GridTable7Colorful_Accent6" | "ListTable1Light" | "ListTable1Light_Accent1" | "ListTable1Light_Accent2" | "ListTable1Light_Accent3" | "ListTable1Light_Accent4" | "ListTable1Light_Accent5" | "ListTable1Light_Accent6" | "ListTable2" | "ListTable2_Accent1" | "ListTable2_Accent2" | "ListTable2_Accent3" | "ListTable2_Accent4" | "ListTable2_Accent5" | "ListTable2_Accent6" | "ListTable3" | "ListTable3_Accent1" | "ListTable3_Accent2" | "ListTable3_Accent3" | "ListTable3_Accent4" | "ListTable3_Accent5" | "ListTable3_Accent6" | "ListTable4" | "ListTable4_Accent1" | "ListTable4_Accent2" | "ListTable4_Accent3" | "ListTable4_Accent4" | "ListTable4_Accent5" | "ListTable4_Accent6" | "ListTable5Dark" | "ListTable5Dark_Accent1" | "ListTable5Dark_Accent2" | "ListTable5Dark_Accent3" | "ListTable5Dark_Accent4" | "ListTable5Dark_Accent5" | "ListTable5Dark_Accent6" | "ListTable6Colorful" | "ListTable6Colorful_Accent1" | "ListTable6Colorful_Accent2" | "ListTable6Colorful_Accent3" | "ListTable6Colorful_Accent4" | "ListTable6Colorful_Accent5" | "ListTable6Colorful_Accent6" | "ListTable7Colorful" | "ListTable7Colorful_Accent1" | "ListTable7Colorful_Accent2" | "ListTable7Colorful_Accent3" | "ListTable7Colorful_Accent4" | "ListTable7Colorful_Accent5" | "ListTable7Colorful_Accent6";`
#### Property Value

[Word.BuiltInStyleName](https://learn.microsoft.com/en-us/javascript/api/word/word.builtinstylename) | "Other" | "Normal" | "Heading1" | "Heading2" | "Heading3" | "Heading4" | "Heading5" | "Heading6" | "Heading7" | "Heading8" | "Heading9" | "Toc1" | "Toc2" | "Toc3" | "Toc4" | "Toc5" | "Toc6" | "Toc7" | "Toc8" | "Toc9" | "FootnoteText" | "Header" | "Footer" | "Caption" | "FootnoteReference" | "EndnoteReference" | "EndnoteText" | "Title" | "Subtitle" | "Hyperlink" | "Strong" | "Emphasis" | "NoSpacing" | "ListParagraph" | "Quote" | "IntenseQuote" | "SubtleEmphasis" | "IntenseEmphasis" | "SubtleReference" | "IntenseReference" | "BookTitle" | "Bibliography" | "TocHeading" | "TableGrid" | "PlainTable1" | "PlainTable2" | "PlainTable3" | "PlainTable4" | "PlainTable5" | "TableGridLight" | "GridTable1Light" | "GridTable1Light_Accent1" | "GridTable1Light_Accent2" | "GridTable1Light_Accent3" | "GridTable1Light_Accent4" | "GridTable1Light_Accent5" | "GridTable1Light_Accent6" | "GridTable2" | "GridTable2_Accent1" | "GridTable2_Accent2" | "GridTable2_Accent3" | "GridTable2_Accent4" | "GridTable2_Accent5" | "GridTable2_Accent6" | "GridTable3" | "GridTable3_Accent1" | "GridTable3_Accent2" | "GridTable3_Accent3" | "GridTable3_Accent4" | "GridTable3_Accent5" | "GridTable3_Accent6" | "GridTable4" | "GridTable4_Accent1" | "GridTable4_Accent2" | "GridTable4_Accent3" | "GridTable4_Accent4" | "GridTable4_Accent5" | "GridTable4_Accent6" | "GridTable5Dark" | "GridTable5Dark_Accent1" | "GridTable5Dark_Accent2" | "GridTable5Dark_Accent3" | "GridTable5Dark_Accent4" | "GridTable5Dark_Accent5" | "GridTable5Dark_Accent6" | "GridTable6Colorful" | "GridTable6Colorful_Accent1" | "GridTable6Colorful_Accent2" | "GridTable6Colorful_Accent3" | "GridTable6Colorful_Accent4" | "GridTable6Colorful_Accent5" | "GridTable6Colorful_Accent6" | "GridTable7Colorful" | "GridTable7Colorful_Accent1" | "GridTable7Colorful_Accent2" | "GridTable7Colorful_Accent3" | "GridTable7Colorful_Accent4" | "GridTable7Colorful_Accent5" | "GridTable7Colorful_Accent6" | "ListTable1Light" | "ListTable1Light_Accent1" | "ListTable1Light_Accent2" | "ListTable1Light_Accent3" | "ListTable1Light_Accent4" | "ListTable1Light_Accent5" | "ListTable1Light_Accent6" | "ListTable2" | "ListTable2_Accent1" | "ListTable2_Accent2" | "ListTable2_Accent3" | "ListTable2_Accent4" | "ListTable2_Accent5" | "ListTable2_Accent6" | "ListTable3" | "ListTable3_Accent1" | "ListTable3_Accent2" | "ListTable3_Accent3" | "ListTable3_Accent4" | "ListTable3_Accent5" | "ListTable3_Accent6" | "ListTable4" | "ListTable4_Accent1" | "ListTable4_Accent2" | "ListTable4_Accent3" | "ListTable4_Accent4" | "ListTable4_Accent5" | "ListTable4_Accent6" | "ListTable5Dark" | "ListTable5Dark_Accent1" | "ListTable5Dark_Accent2" | "ListTable5Dark_Accent3" | "ListTable5Dark_Accent4" | "ListTable5Dark_Accent5" | "ListTable5Dark_Accent6" | "ListTable6Colorful" | "ListTable6Colorful_Accent1" | "ListTable6Colorful_Accent2" | "ListTable6Colorful_Accent3" | "ListTable6Colorful_Accent4" | "ListTable6Colorful_Accent5" | "ListTable6Colorful_Accent6" | "ListTable7Colorful" | "ListTable7Colorful_Accent1" | "ListTable7Colorful_Accent2" | "ListTable7Colorful_Accent3" | "ListTable7Colorful_Accent4" | "ListTable7Colorful_Accent5" | "ListTable7Colorful_Accent6"

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the content control subtype. The subtype can be `richTextInline`, `richTextParagraphs`, `richTextTableCell`, `richTextTableRow` and `richTextTable` for rich text content controls, `plainTextInline` and `plainTextParagraph` for plain text content controls, `checkBox` for checkbox content controls, `dropDownList` for dropdown list content controls, `comboBox` for combo box content controls, `buildingBlockGallery` for building block gallery content controls, `datePicker` for date picker content controls, `repeatingSection` for repeating section content controls, `picture` for picture content controls, and `group` for group content controls.

`readonly subtype: Word.ContentControlType | "Unknown" | "RichTextInline" | "RichTextParagraphs" | "RichTextTableCell" | "RichTextTableRow" | "RichTextTable" | "PlainTextInline" | "PlainTextParagraph" | "Picture" | "BuildingBlockGallery" | "CheckBox" | "ComboBox" | "DropDownList" | "DatePicker" | "RepeatingSection" | "RichText" | "PlainText" | "Group";`
#### Property Value

[Word.ContentControlType](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontroltype) | "Unknown" | "RichTextInline" | "RichTextParagraphs" | "RichTextTableCell" | "RichTextTableRow" | "RichTextTable" | "PlainTextInline" | "PlainTextParagraph" | "Picture" | "BuildingBlockGallery" | "CheckBox" | "ComboBox" | "DropDownList" | "DatePicker" | "RepeatingSection" | "RichText" | "PlainText" | "Group"

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of `Table` objects in the content control.

`readonly tables: Word.TableCollection;`
#### Property Value

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies a tag to identify a content control.

`tag: string;`
#### Property Value

string

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/10-content-controls/insert-and-change-content-controls.yaml

// Traverses each paragraph of the document and wraps a content control on each with either a even or odd tags.
await Word.run(async (context) => {
  let paragraphs = context.document.body.paragraphs;
  paragraphs.load("$none"); // Don't need any properties; just wrap each paragraph with a content control.

  await context.sync();

  for (let i = 0; i < paragraphs.items.length; i++) {
    let contentControl = paragraphs.items[i].insertContentControl();
    // For even, tag "even".
    if (i % 2 === 0) {
      contentControl.tag = "even";
    } else {
      contentControl.tag = "odd";
    }
  }
  console.log("Content controls inserted: " + paragraphs.items.length);

  await context.sync();
});
```

Gets the text of the content control.

`readonly text: string;`
#### Property Value

string

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Specifies the title for a content control.

`title: string;`
#### Property Value

string

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the content control type. Only rich text, plain text, check box, dropdown list, combo box, building block gallery, date picker, repeating section, picture, and group content controls are supported currently.

`readonly type: Word.ContentControlType | "Unknown" | "RichTextInline" | "RichTextParagraphs" | "RichTextTableCell" | "RichTextTableRow" | "RichTextTable" | "PlainTextInline" | "PlainTextParagraph" | "Picture" | "BuildingBlockGallery" | "CheckBox" | "ComboBox" | "DropDownList" | "DatePicker" | "RepeatingSection" | "RichText" | "PlainText" | "Group";`
#### Property Value

[Word.ContentControlType](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontroltype) | "Unknown" | "RichTextInline" | "RichTextParagraphs" | "RichTextTableCell" | "RichTextTableRow" | "RichTextTable" | "PlainTextInline" | "PlainTextParagraph" | "Picture" | "BuildingBlockGallery" | "CheckBox" | "ComboBox" | "DropDownList" | "DatePicker" | "RepeatingSection" | "RichText" | "PlainText" | "Group"

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Returns an `XmlMapping` object that represents the mapping of the content control to XML data in the data store of the document.

`readonly xmlMapping: Word.XmlMapping;`
#### Property Value

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Clears the contents of the content control. The user can perform the undo operation on the cleared content.

`clear(): void;`
#### Returns

void

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
    
    // Create a proxy object for the content controls collection.
    const contentControls = context.document.contentControls;
    
    // Queue a command to load the content controls collection.
    contentControls.load('text');
     
    // Synchronize the document state by executing the queued commands, 
    // and return a promise to indicate task completion.
    await context.sync();
        
    if (contentControls.items.length === 0) {
        console.log("There isn't a content control in this document.");
    } else {
        // Queue a command to clear the contents of the first content control.
        contentControls.items[0].clear();

        // Synchronize the document state by executing the queued commands, 
        // and return a promise to indicate task completion.
        await context.sync();
        console.log('Content control cleared of contents.');
    }
});
```

Deletes the content control and its content. If `keepContent` is set to `true`, the content isn't deleted.

`delete(keepContent: boolean): void;`
#### Parameters

keepContent
boolean

Indicates whether the content should be deleted with the content control. If `keepContent` is set to `true`, the content isn't deleted.

#### Returns

void

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/10-content-controls/content-control-ondeleted-event.yaml

await Word.run(async (context) => {
  const contentControls: Word.ContentControlCollection = context.document.contentControls.getByTag("forTesting");
  contentControls.load("items");
  await context.sync();

  if (contentControls.items.length === 0) {
    console.log("There are no content controls in this document.");
  } else {
    console.log("Control to be deleted:", contentControls.items[0]);
    contentControls.items[0].delete(false);
    await context.sync();
  }
});
```

Gets comments associated with the content control.

`getComments(): Word.CommentCollection;`
#### Returns

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the currently supported child content controls in this content control.

`getContentControls(options?: Word.ContentControlOptions): Word.ContentControlCollection;`
#### Parameters

#### Returns

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Important: If specific types are provided in the options parameter, only content controls of supported types are returned. Be aware that an exception will be thrown on using methods of a generic [Word.ContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol) that aren't relevant for the specific type. With time, additional types of content controls may be supported. Therefore, your add-in should request and handle specific types of content controls.

Gets an HTML representation of the `ContentControl` object. When rendered in a web page or HTML viewer, the formatting will be a close, but not exact, match for of the formatting of the document. This method doesn't return the exact same HTML for the same document on different platforms (Windows, Mac, Word on the web, etc.). If you need exact fidelity, or consistency across platforms, use `ContentControl.getOoxml()` and convert the returned XML to HTML.

`getHtml(): OfficeExtension.ClientResult<string>;`
#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
    
    // Create a proxy object for the content controls collection that contains a specific tag.
    const contentControlsWithTag = context.document.contentControls.getByTag('Customer-Address');
    
    // Queue a command to load the tag property for all of content controls.
    contentControlsWithTag.load('tag');
     
    // Synchronize the document state by executing the queued commands, 
    // and return a promise to indicate task completion.
    await context.sync();
    if (contentControlsWithTag.items.length === 0) {
        console.log('No content control found.');
    }
    else {
        // Queue a command to get the HTML contents of the first content control.
        const html = contentControlsWithTag.items[0].getHtml();
    
        // Synchronize the document state by executing the queued commands, 
        // and return a promise to indicate task completion.
        await context.sync();
        console.log('Content control HTML: ' + html.value);
    }
});
```

Gets the Office Open XML (OOXML) representation of the `ContentControl` object.

`getOoxml(): OfficeExtension.ClientResult<string>;`
#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
    
    // Create a proxy object for the content controls collection.
    const contentControls = context.document.contentControls;
    
    // Queue a command to load the id property for all of the content controls.
    contentControls.load('id');
     
    // Synchronize the document state by executing the queued commands, 
    // and return a promise to indicate task completion.
    await context.sync();
    if (contentControls.items.length === 0) {
        console.log('No content control found.');
    }
    else {
        // Queue a command to get the OOXML contents of the first content control.
        const ooxml = contentControls.items[0].getOoxml();
    
        // Synchronize the document state by executing the queued commands, 
        // and return a promise to indicate task completion.
        await context.sync();
        console.log('Content control OOXML: ' + ooxml.value);
    }
});
```

Gets the whole content control, or the starting or ending point of the content control, as a range.

`getRange(rangeLocation?: Word.RangeLocation | "Whole" | "Start" | "End" | "Before" | "After" | "Content"): Word.Range;`
#### Parameters

rangeLocation
[Word.RangeLocation](https://learn.microsoft.com/en-us/javascript/api/word/word.rangelocation) | "Whole" | "Start" | "End" | "Before" | "After" | "Content"

Optional. The range location must be `whole`, `start`, `end`, `before`, `after`, or `content`.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets reviewed text based on ChangeTrackingVersion selection.

`getReviewedText(changeTrackingVersion?: Word.ChangeTrackingVersion): OfficeExtension.ClientResult<string>;`
#### Parameters

#### Returns

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets reviewed text based on ChangeTrackingVersion selection.

`getReviewedText(changeTrackingVersion?: "Original" | "Current"): OfficeExtension.ClientResult<string>;`
#### Parameters

changeTrackingVersion
"Original" | "Current"

Optional. The value must be `original` or `current`. The default is `current`.

#### Returns

#### Remarks

[API set: WordApi 1.4](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the text ranges in the content control by using punctuation marks and other ending marks.

`getTextRanges(endingMarks: string[], trimSpacing?: boolean): Word.RangeCollection;`
#### Parameters

endingMarks
string[]

The punctuation marks and other ending marks as an array of strings.

trimSpacing
boolean

Optional. Indicates whether to trim spacing characters (spaces, tabs, column breaks, and paragraph end marks) from the start and end of the ranges returned in the range collection. Default is `false` which indicates that spacing characters at the start and end of the ranges are included in the range collection.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Gets the collection of the `TrackedChange` objects in the content control.

`getTrackedChanges(): Word.TrackedChangeCollection;`
#### Returns

#### Remarks

[API set: WordApi 1.6](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts a break at the specified location in the main document. This method cannot be used with `richTextTable`, `richTextTableRow`, and `richTextTableCell` content controls.

`insertBreak(breakType: Word.BreakType | "Page" | "Next" | "SectionNext" | "SectionContinuous" | "SectionEven" | "SectionOdd" | "Line", insertLocation: Word.InsertLocation.start | Word.InsertLocation.end | Word.InsertLocation.before | Word.InsertLocation.after | "Start" | "End" | "Before" | "After"): void;`
#### Parameters

breakType
[Word.BreakType](https://learn.microsoft.com/en-us/javascript/api/word/word.breaktype) | "Page" | "Next" | "SectionNext" | "SectionContinuous" | "SectionEven" | "SectionOdd" | "Line"

Type of break.

insertLocation
[start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | [before](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-before-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-after-member) | "Start" | "End" | "Before" | "After"

The value must be `start`, `end`, `before`, or `after`.

#### Returns

void

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
    
    // Create a proxy object for the content controls collection.
    const contentControls = context.document.contentControls;
    
    // Queue a command to load the id property for all of content controls.
    contentControls.load('id');
    
    // Synchronize the document state by executing the queued commands, 
    // and return a promise to indicate task completion.
    // We now will have access to the content control collection.
    await context.sync();
    if (contentControls.items.length === 0) {
        console.log('No content control found.');
    }
    else {
        // Queue a command to insert a page break after the first content control.
        contentControls.items[0].insertBreak(Word.BreakType.page, Word.InsertLocation.after);
        
        // Synchronize the document state by executing the queued commands, 
        // and return a promise to indicate task completion.
        await context.sync();
        console.log('Inserted a page break after the first content control.');    
    }
});
```

Inserts a document into the content control at the specified location.

`insertFileFromBase64(base64File: string, insertLocation: Word.InsertLocation.replace | Word.InsertLocation.start | Word.InsertLocation.end | "Replace" | "Start" | "End"): Word.Range;`
#### Parameters

base64File
string

The Base64-encoded content of a .docx file.

insertLocation
[replace](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-replace-member) | [start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | "Replace" | "Start" | "End"

The value must be `replace`, `start`, or `end`. `replace` cannot be used with `richTextTable` and `richTextTableRow` content controls.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Insertion isn't supported if the document being inserted contains an ActiveX control (likely in a form field). Consider replacing such a form field with a content control or other option appropriate for your scenario.

Inserts HTML into the content control at the specified location.

`insertHtml(html: string, insertLocation: Word.InsertLocation.replace | Word.InsertLocation.start | Word.InsertLocation.end | "Replace" | "Start" | "End"): Word.Range;`
#### Parameters

html
string

The HTML to be inserted in to the content control.

insertLocation
[replace](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-replace-member) | [start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | "Replace" | "Start" | "End"

The value must be `replace`, `start`, or `end`. `replace` cannot be used with `richTextTable` and `richTextTableRow` content controls.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
    
    // Create a proxy object for the content controls collection.
    const contentControls = context.document.contentControls;
    
    // Queue a command to load the id property for all of the content controls.
    contentControls.load('id');
     
    // Synchronize the document state by executing the queued commands, 
    // and return a promise to indicate task completion.
    await context.sync();
    if (contentControls.items.length === 0) {
        console.log('No content control found.');
    }
    else {
        // Queue a command to put HTML into the contents of the first content control.
        contentControls.items[0].insertHtml(
            '<strong>HTML content inserted into the content control.</strong>',
            'Start');
    
        // Synchronize the document state by executing the queued commands, 
        // and return a promise to indicate task completion.
        await context.sync();
        console.log('Inserted HTML in the first content control.');
    }
});
```

Inserts an inline picture into the content control at the specified location.

`insertInlinePictureFromBase64(base64EncodedImage: string, insertLocation: Word.InsertLocation.replace | Word.InsertLocation.start | Word.InsertLocation.end | "Replace" | "Start" | "End"): Word.InlinePicture;`
#### Parameters

base64EncodedImage
string

The Base64-encoded image to be inserted in the content control.

insertLocation
[replace](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-replace-member) | [start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | "Replace" | "Start" | "End"

The value must be `replace`, `start`, or `end`. `replace` cannot be used with `richTextTable` and `richTextTableRow` content controls.

#### Returns

#### Remarks

[API set: WordApi 1.2](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts OOXML into the content control at the specified location.

`insertOoxml(ooxml: string, insertLocation: Word.InsertLocation.replace | Word.InsertLocation.start | Word.InsertLocation.end | "Replace" | "Start" | "End"): Word.Range;`
#### Parameters

ooxml
string

The OOXML to be inserted in to the content control.

insertLocation
[replace](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-replace-member) | [start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | "Replace" | "Start" | "End"

The value must be `replace`, `start`, or `end`. `replace` cannot be used with `richTextTable` and `richTextTableRow` content controls.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
    
    // Create a proxy object for the content controls collection.
    const contentControls = context.document.contentControls;
    
    // Queue a command to load the id property for all of the content controls.
    contentControls.load('id');
     
    // Synchronize the document state by executing the queued commands, 
    // and return a promise to indicate task completion.
    await context.sync();
    if (contentControls.items.length === 0) {
        console.log('No content control found.');
    }
    else {
        // Queue a command to put OOXML into the contents of the first content control.
        contentControls.items[0].insertOoxml("<pkg:package xmlns:pkg='http://schemas.microsoft.com/office/2006/xmlPackage'><pkg:part pkg:name='/_rels/.rels' pkg:contentType='application/vnd.openxmlformats-package.relationships+xml' pkg:padding='512'><pkg:xmlData><Relationships xmlns='http://schemas.openxmlformats.org/package/2006/relationships'><Relationship Id='rId1' Type='http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument' Target='word/document.xml'/></Relationships></pkg:xmlData></pkg:part><pkg:part pkg:name='/word/document.xml' pkg:contentType='application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml'><pkg:xmlData><w:document xmlns:w='http://schemas.openxmlformats.org/wordprocessingml/2006/main' ><w:body><w:p><w:pPr><w:spacing w:before='360' w:after='0' w:line='480' w:lineRule='auto'/><w:rPr><w:color w:val='70AD47' w:themeColor='accent6'/><w:sz w:val='28'/></w:rPr></w:pPr><w:r><w:rPr><w:color w:val='70AD47' w:themeColor='accent6'/><w:sz w:val='28'/></w:rPr><w:t>This text has formatting directly applied to achieve its font size, color, line spacing, and paragraph spacing.</w:t></w:r></w:p></w:body></w:document></pkg:xmlData></pkg:part></pkg:package>", "End");
    
        // Synchronize the document state by executing the queued commands, 
        // and return a promise to indicate task completion.
        await context.sync();
        console.log('Inserted OOXML in the first content control.');
    }
});  

// Read "Create better add-ins for Word with Office Open XML" for guidance on working with OOXML.
// https://learn.microsoft.com/office/dev/add-ins/word/create-better-add-ins-for-word-with-office-open-xml
```

Inserts a paragraph at the specified location.

`insertParagraph(paragraphText: string, insertLocation: Word.InsertLocation.start | Word.InsertLocation.end | Word.InsertLocation.before | Word.InsertLocation.after | "Start" | "End" | "Before" | "After"): Word.Paragraph;`
#### Parameters

paragraphText
string

The paragraph text to be inserted.

insertLocation
[start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | [before](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-before-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-after-member) | "Start" | "End" | "Before" | "After"

The value must be `start`, `end`, `before`, or `after`. `before` and `after` cannot be used with `richTextTable`, `richTextTableRow`, and `richTextTableCell` content controls.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
    
    // Create a proxy object for the content controls collection.
    const contentControls = context.document.contentControls;
    
    // Queue a command to load the id property for all of the content controls.
    contentControls.load('id');
     
    // Synchronize the document state by executing the queued commands, 
    // and return a promise to indicate task completion.
    await context.sync();
    if (contentControls.items.length === 0) {
        console.log('No content control found.');
    }
    else {
        // Queue a command to insert a paragraph after the first content control.
        contentControls.items[0].insertParagraph('Text of the inserted paragraph.', 'After');
    
        // Synchronize the document state by executing the queued commands, 
        // and return a promise to indicate task completion.
        await context.sync();
        console.log('Inserted a paragraph after the first content control.');
    }
});
```

Inserts a table with the specified number of rows and columns into, or next to, a content control.

`insertTable(rowCount: number, columnCount: number, insertLocation: Word.InsertLocation.start | Word.InsertLocation.end | Word.InsertLocation.before | Word.InsertLocation.after | "Start" | "End" | "Before" | "After", values?: string[][]): Word.Table;`
#### Parameters

rowCount
number

The number of rows in the table.

columnCount
number

The number of columns in the table.

insertLocation
[start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | [before](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-before-member) | [after](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-after-member) | "Start" | "End" | "Before" | "After"

The value must be `start`, `end`, `before`, or `after`. `before` and `after` cannot be used with `richTextTable`, `richTextTableRow`, and `richTextTableCell` content controls.

values
string[][]

Optional 2D array. Cells are filled if the corresponding strings are specified in the array.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Inserts text into the content control at the specified location.

`insertText(text: string, insertLocation: Word.InsertLocation.replace | Word.InsertLocation.start | Word.InsertLocation.end | "Replace" | "Start" | "End"): Word.Range;`
#### Parameters

text
string

The text to be inserted in to the content control.

insertLocation
[replace](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-replace-member) | [start](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-start-member) | [end](https://learn.microsoft.com/en-us/javascript/api/word/word.insertlocation#word-word-insertlocation-end-member) | "Replace" | "Start" | "End"

The value must be `replace`, `start`, or `end`. `replace` cannot be used with `richTextTable` and `richTextTableRow` content controls.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
    
    // Create a proxy object for the content controls collection.
    const contentControls = context.document.contentControls;
    
    // Queue a command to load the id property for all of the content controls.
    contentControls.load('id');
     
    // Synchronize the document state by executing the queued commands, 
    // and return a promise to indicate task completion.
    await context.sync();
    if (contentControls.items.length === 0) {
        console.log('No content control found.');
    }
    else {
        // Queue a command to replace text in the first content control.
        contentControls.items[0].insertText('Replaced text in the first content control.', 'Replace');
    
        // Synchronize the document state by executing the queued commands, 
        // and return a promise to indicate task completion.
        await context.sync();
        console.log('Replaced text in the first content control.');
    }
});  

// The Silly stories add-in sample shows how to use the insertText method.
// https://aka.ms/sillystorywordaddin
```

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

`load(options?: Word.Interfaces.ContentControlLoadOptions): Word.ContentControl;`
#### Parameters

#### Returns

#### Examples

```
// Load all of the content control properties
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
    
    // Create a proxy object for the content controls collection.
    const contentControls = context.document.contentControls;
    
    // Queue a command to load the id property for all of the content controls.
    contentControls.load('id');
     
    // Synchronize the document state by executing the queued commands, 
    // and return a promise to indicate task completion.
    await context.sync();
    if (contentControls.items.length === 0) {
        console.log('No content control found.');
    } else {
        // Queue a command to load the properties on the first content control.
        contentControls.items[0].load(  'appearance,' +
                                        'cannotDelete,' +
                                        'cannotEdit,' +
                                        'id,' +
                                        'placeHolderText,' +
                                        'removeWhenEdited,' +
                                        'title,' +
                                        'text,' +
                                        'type,' +
                                        'style,' +
                                        'tag,' +
                                        'font/size,' +
                                        'font/name,' +
                                        'font/color');             
    
        // Synchronize the document state by executing the queued commands, 
        // and return a promise to indicate task completion.
        await context.sync();
        console.log('Property values of the first content control:' + 
            '   ----- appearance: ' + contentControls.items[0].appearance + 
            '   ----- cannotDelete: ' + contentControls.items[0].cannotDelete +
            '   ----- cannotEdit: ' + contentControls.items[0].cannotEdit +
            '   ----- color: ' + contentControls.items[0].color +
            '   ----- id: ' + contentControls.items[0].id +
            '   ----- placeHolderText: ' + contentControls.items[0].placeholderText +
            '   ----- removeWhenEdited: ' + contentControls.items[0].removeWhenEdited +
            '   ----- title: ' + contentControls.items[0].title +
            '   ----- text: ' + contentControls.items[0].text +
            '   ----- type: ' + contentControls.items[0].type +
            '   ----- style: ' + contentControls.items[0].style +
            '   ----- tag: ' + contentControls.items[0].tag +
            '   ----- font size: ' + contentControls.items[0].font.size +
            '   ----- font name: ' + contentControls.items[0].font.name +
            '   ----- font color: ' + contentControls.items[0].font.color);
    }
});
```

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

`load(propertyNames?: string | string[]): Word.ContentControl;`
#### Parameters

propertyNames
string | string[]

A comma-delimited string or an array of strings that specify the properties to load.

#### Returns

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

```
load(propertyNamesAndPaths?: {
            select?: string;
            expand?: string;
        }): Word.ContentControl;
```

#### Parameters

propertyNamesAndPaths
{ select?: string; expand?: string; }

`propertyNamesAndPaths.select` is a comma-delimited string that specifies the properties to load, and `propertyNamesAndPaths.expand` is a comma-delimited string that specifies the navigation properties to load.

#### Returns

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Resets the state of the content control.

`resetState(): void;`
#### Returns

void

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/99-preview-apis/insert-and-change-content-controls.yaml

// Resets the state of the first content control.
await Word.run(async (context) => {
  let firstContentControl = context.document.contentControls.getFirstOrNullObject();
  await context.sync();

  if (firstContentControl.isNullObject) {
    console.warn("There are no content controls in this document.");
    return;
  }

  firstContentControl.resetState();
  firstContentControl.load("id");
  await context.sync();

  console.log(`Reset state of first content control with ID: ${firstContentControl.id}`);
});
```

Performs a search with the specified search options on the scope of the `ContentControl` object. The search results are a collection of `Range` objects.

```
search(searchText: string, searchOptions?: Word.SearchOptions | {
            ignorePunct?: boolean;
            ignoreSpace?: boolean;
            matchCase?: boolean;
            matchPrefix?: boolean;
            matchSuffix?: boolean;
            matchWholeWord?: boolean;
            matchWildcards?: boolean;
        }): Word.RangeCollection;
```

#### Parameters

searchText
string

The search text.

searchOptions
[Word.SearchOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.searchoptions) | { ignorePunct?: boolean; ignoreSpace?: boolean; matchCase?: boolean; matchPrefix?: boolean; matchSuffix?: boolean; matchWholeWord?: boolean; matchWildcards?: boolean; }

Optional. Options for the search.

#### Returns

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
    
    // Create a proxy object for the content controls collection.
    const contentControls = context.document.contentControls;
    
    // Queue a command to load the id property for all of the content controls.
    contentControls.load('id');
     
    // Synchronize the document state by executing the queued commands, 
    // and return a promise to indicate task completion.
    await context.sync();
    if (contentControls.items.length === 0) {
        console.log('No content control found.');
    }
    else {
        // Queue a command to select the first content control.
        contentControls.items[0].select();
    
        // Synchronize the document state by executing the queued commands, 
        // and return a promise to indicate task completion.
        await context.sync();
        console.log('Selected the first content control.');
    }
});
```

Selects the content control. This causes Word to scroll to the selection.

`select(selectionMode?: Word.SelectionMode): void;`
#### Parameters

selectionMode[Word.SelectionMode](https://learn.microsoft.com/en-us/javascript/api/word/word.selectionmode)
Optional. The selection mode must be `select`, `start`, or `end`. `select` is the default.

#### Returns

void

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Selects the content control. This causes Word to scroll to the selection.

`select(selectionMode?: "Select" | "Start" | "End"): void;`
#### Parameters

selectionMode
"Select" | "Start" | "End"

Optional. The selection mode must be `select`, `start`, or `end`. `select` is the default.

#### Returns

void

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Sets multiple properties of an object at the same time. You can pass either a plain object with the appropriate properties, or another API object of the same type.

`set(properties: Interfaces.ContentControlUpdateData, options?: OfficeExtension.UpdateOptions): void;`
#### Parameters

#### Returns

void

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/10-content-controls/insert-and-change-content-controls.yaml

// Adds title and colors to odd and even content controls and changes their appearance.
await Word.run(async (context) => {
  // Get the complete sentence (as range) associated with the insertion point.
  let evenContentControls = context.document.contentControls.getByTag("even");
  let oddContentControls = context.document.contentControls.getByTag("odd");
  evenContentControls.load("length");
  oddContentControls.load("length");

  await context.sync();

  for (let i = 0; i < evenContentControls.items.length; i++) {
    // Change a few properties and append a paragraph.
    evenContentControls.items[i].set({
      color: "red",
      title: "Odd ContentControl #" + (i + 1),
      appearance: Word.ContentControlAppearance.tags
    });
    evenContentControls.items[i].insertParagraph("This is an odd content control", "End");
  }

  for (let j = 0; j < oddContentControls.items.length; j++) {
    // Change a few properties and append a paragraph.
    oddContentControls.items[j].set({
      color: "green",
      title: "Even ContentControl #" + (j + 1),
      appearance: "Tags"
    });
    oddContentControls.items[j].insertHtml("This is an <b>even</b> content control", "End");
  }

  await context.sync();
});
```

Sets multiple properties on the object at the same time, based on an existing loaded object.

`set(properties: Word.ContentControl): void;`
#### Parameters

#### Returns

void

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Sets the state of the content control.

`setState(contentControlState: Word.ContentControlState): void;`
#### Parameters

#### Returns

void

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/99-preview-apis/insert-and-change-content-controls.yaml

// Sets the state of the first content control.
await Word.run(async (context) => {
  const state = ((document.getElementById("state-to-set") as HTMLSelectElement)
    .value as unknown) as Word.ContentControlState;
  let firstContentControl = context.document.contentControls.getFirstOrNullObject();
  await context.sync();

  if (firstContentControl.isNullObject) {
    console.warn("There are no content controls in this document.");
    return;
  }

  firstContentControl.setState(state);
  firstContentControl.load("id");
  await context.sync();

  console.log(`Set state of first content control with ID ${firstContentControl.id} to ${state}.`);
});
```

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Sets the state of the content control.

`setState(contentControlState: "Error" | "Warning"): void;`
#### Parameters

contentControlState
"Error" | "Warning"

State to be set.

#### Returns

void

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Splits the content control into child ranges by using delimiters.

`split(delimiters: string[], multiParagraphs?: boolean, trimDelimiters?: boolean, trimSpacing?: boolean): Word.RangeCollection;`
#### Parameters

delimiters
string[]

The delimiters as an array of strings.

multiParagraphs
boolean

Optional. Indicates whether a returned child range can cover multiple paragraphs. Default is `false` which indicates that the paragraph boundaries are also used as delimiters.

trimDelimiters
boolean

Optional. Indicates whether to trim delimiters from the ranges in the range collection. Default is `false` which indicates that the delimiters are included in the ranges returned in the range collection.

trimSpacing
boolean

Optional. Indicates whether to trim spacing characters (spaces, tabs, column breaks, and paragraph end marks) from the start and end of the ranges returned in the range collection. Default is `false` which indicates that spacing characters at the start and end of the ranges are included in the range collection.

#### Returns

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Overrides the JavaScript `toJSON()` method in order to provide more useful output when an API object is passed to `JSON.stringify()`. (`JSON.stringify`, in turn, calls the `toJSON` method of the object that's passed to it.) Whereas the original `Word.ContentControl` object is an API object, the `toJSON` method returns a plain JavaScript object (typed as `Word.Interfaces.ContentControlData`) that contains shallow copies of any loaded child properties from the original object.

`toJSON(): Word.Interfaces.ContentControlData;`
#### Returns

Track the object for automatic adjustment based on surrounding changes in the document. This call is a shorthand for [context.trackedObjects.add(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). If you're using this object across `.sync` calls and outside the sequential execution of a ".run" batch, and get an "InvalidObjectPath" error when setting a property or invoking a method on the object, you need to add the object to the tracked object collection when the object was first created. If this object is part of a collection, you should also track the parent collection.

`track(): Word.ContentControl;`
#### Returns

Release the memory associated with this object, if it has previously been tracked. This call is shorthand for [context.trackedObjects.remove(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). Having many tracked objects slows down the host application, so please remember to free any objects you add, once you're done using them. You'll need to call `context.sync()` before the memory release takes effect.

`untrack(): Word.ContentControl;`
#### Returns

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Occurs when new comments are added.

`readonly onCommentAdded: OfficeExtension.EventHandlers<Word.CommentEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Occurs when a comment or its reply is changed.

`readonly onCommentChanged: OfficeExtension.EventHandlers<Word.CommentEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Occurs when a comment is deselected.

`readonly onCommentDeselected: OfficeExtension.EventHandlers<Word.CommentEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Occurs when a comment is selected.

`readonly onCommentSelected: OfficeExtension.EventHandlers<Word.CommentEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi BETA (PREVIEW ONLY)](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

Occurs when data within the content control are changed. To get the new text, load this content control in the handler. To get the old text, do not load it.

`readonly onDataChanged: OfficeExtension.EventHandlers<Word.ContentControlDataChangedEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/10-content-controls/content-control-ondatachanged-event.yaml

await Word.run(async (context) => {
  const contentControls: Word.ContentControlCollection = context.document.contentControls;
  contentControls.load("items");
  await context.sync();

  // Register the onDataChanged event handler on each content control.
  if (contentControls.items.length === 0) {
    console.log("There aren't any content controls in this document so can't register event handlers.");
  } else {
    for (let i = 0; i < contentControls.items.length; i++) {
      eventContexts[i] = contentControls.items[i].onDataChanged.add(contentControlDataChanged);
      contentControls.items[i].track();
    }

    await context.sync();

    console.log("Added event handlers for when data is changed in content controls.");
  }
});

...

async function contentControlDataChanged(event: Word.ContentControlDataChangedEventArgs) {
  await Word.run(async (context) => {
    console.log(`${event.eventType} event detected. IDs of content controls where data was changed:`, event.ids);
  });
}
```

Occurs when the content control is deleted. Do not load this content control in the handler, otherwise you won't be able to get its original properties.

`readonly onDeleted: OfficeExtension.EventHandlers<Word.ContentControlDeletedEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/10-content-controls/content-control-ondeleted-event.yaml

await Word.run(async (context) => {
  const contentControls: Word.ContentControlCollection = context.document.contentControls;
  contentControls.load("items");
  await context.sync();

  // Register the onDeleted event handler on each content control.
  if (contentControls.items.length === 0) {
    console.log("There aren't any content controls in this document so can't register event handlers.");
  } else {
    for (let i = 0; i < contentControls.items.length; i++) {
      eventContexts[i] = contentControls.items[i].onDeleted.add(contentControlDeleted);
      contentControls.items[i].track();
    }

    await context.sync();

    console.log("Added event handlers for when content controls are deleted.");
  }
});

...

async function contentControlDeleted(event: Word.ContentControlDeletedEventArgs) {
  await Word.run(async (context) => {
    console.log(`${event.eventType} event detected. IDs of content controls that were deleted:`, event.ids);
  });
}
```

Occurs when the content control is entered.

`readonly onEntered: OfficeExtension.EventHandlers<Word.ContentControlEnteredEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/10-content-controls/content-control-onentered-event.yaml

await Word.run(async (context) => {
  const contentControls: Word.ContentControlCollection = context.document.contentControls;
  contentControls.load("items");
  await context.sync();

  // Register the onEntered event handler on each content control.
  if (contentControls.items.length === 0) {
    console.log("There aren't any content controls in this document so can't register event handlers.");
  } else {
    for (let i = 0; i < contentControls.items.length; i++) {
      eventContexts[i] = contentControls.items[i].onEntered.add(contentControlEntered);
      contentControls.items[i].track();
    }

    await context.sync();

    console.log("Added event handlers for when the cursor is placed in content controls.");
  }
});

...

async function contentControlEntered(event: Word.ContentControlEnteredEventArgs) {
  await Word.run(async (context) => {
    console.log(`${event.eventType} event detected. ID of content control that was entered: ${event.ids[0]}`);
  });
}
```

Occurs when the content control is exited, for example, when the cursor leaves the content control.

`readonly onExited: OfficeExtension.EventHandlers<Word.ContentControlExitedEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/10-content-controls/content-control-onexited-event.yaml

await Word.run(async (context) => {
  const contentControls: Word.ContentControlCollection = context.document.contentControls;
  contentControls.load("items");
  await context.sync();

  // Register the onExited event handler on each content control.
  if (contentControls.items.length === 0) {
    console.log("There aren't any content controls in this document so can't register event handlers.");
  } else {
    for (let i = 0; i < contentControls.items.length; i++) {
      eventContexts[i] = contentControls.items[i].onExited.add(contentControlExited);
      contentControls.items[i].track();
    }

    await context.sync();

    console.log("Added event handlers for when the cursor is removed from within content controls.");
  }
});

...

async function contentControlExited(event: Word.ContentControlExitedEventArgs) {
  await Word.run(async (context) => {
    console.log(`${event.eventType} event detected. ID of content control that was exited: ${event.ids[0]}`);
  });
}
```

Occurs when selection within the content control is changed.

`readonly onSelectionChanged: OfficeExtension.EventHandlers<Word.ContentControlSelectionChangedEventArgs>;`
#### Event Type

#### Remarks

[API set: WordApi 1.5](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

```
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/10-content-controls/content-control-onselectionchanged-event.yaml

await Word.run(async (context) => {
  const contentControls: Word.ContentControlCollection = context.document.contentControls;
  contentControls.load("items");
  await context.sync();

  if (contentControls.items.length === 0) {
    console.log("There aren't any content controls in this document so can't register event handlers.");
  } else {
    for (let i = 0; i < contentControls.items.length; i++) {
      eventContexts[i] = contentControls.items[i].onSelectionChanged.add(contentControlSelectionChanged);
      contentControls.items[i].track();
    }

    await context.sync();

    console.log("Added event handlers for when selections are changed in content controls.");
  }
});

...

async function contentControlSelectionChanged(event: Word.ContentControlSelectionChangedEventArgs) {
  await Word.run(async (context) => {
    console.log(`${event.eventType} event detected. IDs of content controls where selection was changed:`, event.ids);
  });
}
```




# SOURCE: https://learn.microsoft.com/en-us/javascript/api/word/word.section
---
Title: Word.Section class - Office Add-ins

URL Source: https://learn.microsoft.com/en-us/javascript/api/word/word.section

Markdown Content:
# Word.Section class - Office Add-ins | Microsoft Learn

[Skip to main content](https://learn.microsoft.com/en-us/javascript/api/word/word.section#main)[Skip to in-page navigation](https://learn.microsoft.com/en-us/javascript/api/word/word.section#side-doc-outline)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/javascript/api/word/word.section#)

## Microsoft Build 2026

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/javascript/api/word/word.section#)

![Image 1](https://learn.microsoft.com/en-us/javascript/api/word/word.section)

![Image 2](https://learn.microsoft.com/en-us/javascript/api/word/word.section)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Analytics](https://learn.microsoft.com/en-us/users/me/analytics/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/javascript/api/word/word.section#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Register now. Spots filling fast

[Microsoft Build](https://build.microsoft.com/home?wt.mc_ID=msbuild26_ciarmar_corp_np_oo_MSL_reg)
Build, ship, and scale with AI-first tools and platforms.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Register now. Spots filling fast

[Microsoft Build](https://build.microsoft.com/home?wt.mc_ID=msbuild26_ciarmar_corp_np_oo_MSL_reg)
Build, ship, and scale with AI-first tools and platforms.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Register now. Spots filling fast

[Microsoft Build](https://build.microsoft.com/home?wt.mc_ID=msbuild26_ciarmar_corp_np_oo_MSL_reg)
Build, ship, and scale with AI-first tools and platforms.

*   Topics

    *   [Agents](https://learn.microsoft.com/en-us/agents/)
Key concepts and resources for agentic computing 
    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Register now. Spots filling fast

[Microsoft Build](https://build.microsoft.com/home?wt.mc_ID=msbuild26_ciarmar_corp_np_oo_MSL_reg)
Build, ship, and scale with AI-first tools and platforms.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/javascript/api/word/word.section#)

![Image 3](https://learn.microsoft.com/en-us/javascript/api/word/word.section)

![Image 4](https://learn.microsoft.com/en-us/javascript/api/word/word.section)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Analytics](https://learn.microsoft.com/en-us/users/me/analytics/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/javascript/api/word/word.section#)

[Office Add-ins](https://learn.microsoft.com/en-us/office/dev/add-ins/)
*   Guides
    *   [Beginners](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/learning-path-beginner)
    *   [Transition from VSTO](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/learning-path-transition)

*   Office applications
    *   [Excel](https://learn.microsoft.com/en-us/office/dev/add-ins/excel)
    *   [OneNote](https://learn.microsoft.com/en-us/office/dev/add-ins/onenote)
    *   [Outlook](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook)
    *   [PowerPoint](https://learn.microsoft.com/en-us/office/dev/add-ins/powerpoint)
    *   [Project](https://learn.microsoft.com/en-us/office/dev/add-ins/project)
    *   [Visio](https://learn.microsoft.com/en-us/office/dev/add-ins/visio)
    *   [Word](https://learn.microsoft.com/en-us/office/dev/add-ins/word)

*   Resources
    *   [Office Dev Center](https://developer.microsoft.com/office)
    *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/office-add-ins/)
    *   [Samples](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Samples,Office%20Add-ins)
    *   [Tools](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Tools,Office%20Add-ins)
    *   [Videos](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Videos,Podcasts,Office%20Add-ins)
    *   [Community Calls](https://aka.ms/M365DevCalls)
    *   [Developer Program](https://aka.ms/m365devprogram)
    *   [Support](https://developer.microsoft.com/office#officecommunity)
    *   [All Resources](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Office)

*   More
    *   Guides
        *   [Beginners](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/learning-path-beginner)
        *   [Transition from VSTO](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/learning-path-transition)

    *   Office applications
        *   [Excel](https://learn.microsoft.com/en-us/office/dev/add-ins/excel)
        *   [OneNote](https://learn.microsoft.com/en-us/office/dev/add-ins/onenote)
        *   [Outlook](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook)
        *   [PowerPoint](https://learn.microsoft.com/en-us/office/dev/add-ins/powerpoint)
        *   [Project](https://learn.microsoft.com/en-us/office/dev/add-ins/project)
        *   [Visio](https://learn.microsoft.com/en-us/office/dev/add-ins/visio)
        *   [Word](https://learn.microsoft.com/en-us/office/dev/add-ins/word)

    *   Resources
        *   [Office Dev Center](https://developer.microsoft.com/office)
        *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/office-add-ins/)
        *   [Samples](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Samples,Office%20Add-ins)
        *   [Tools](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Tools,Office%20Add-ins)
        *   [Videos](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Videos,Podcasts,Office%20Add-ins)
        *   [Community Calls](https://aka.ms/M365DevCalls)
        *   [Developer Program](https://aka.ms/m365devprogram)
        *   [Support](https://developer.microsoft.com/office#officecommunity)
        *   [All Resources](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Office)

[Free account](https://aka.ms/m365devprogram)

Version

Word JavaScript API Preview
*   Common JavaScript API
    *   [Preview](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=common-js-preview)
    *   [Release](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=common-js)

*   Excel JavaScript API
    *   [Preview](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-preview)
    *   [Online only](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-online)
    *   [1.1 Desktop only](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-desktop-1.1)
    *   [1.20](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-1.20)
    *   [1.19](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-1.19)
    *   [1.18](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-1.18)
    *   [1.17](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-1.17)
    *   [1.16](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-1.16)
    *   [1.15](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-1.15)
    *   [1.14](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-1.14)
    *   [1.13](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-1.13)
    *   [1.12](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-1.12)
    *   [1.11](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-1.11)
    *   [1.10](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-1.10)
    *   [1.9](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-1.9)
    *   [1.8](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-1.8)
    *   [1.7](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-1.7)
    *   [1.6](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-1.6)
    *   [1.5](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-1.5)
    *   [1.4](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-1.4)
    *   [1.3](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-1.3)
    *   [1.2](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-1.2)
    *   [1.1](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=excel-js-1.1)

*   [OneNote JavaScript API 1.1](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=onenote-js-1.1)
*   Outlook JavaScript API
    *   [Preview](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=outlook-js-preview)
    *   [1.15](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=outlook-js-1.15)
    *   [1.14](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=outlook-js-1.14)
    *   [1.13](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=outlook-js-1.13)
    *   [1.12](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=outlook-js-1.12)
    *   [1.11](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=outlook-js-1.11)
    *   [1.10](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=outlook-js-1.10)
    *   [1.9](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=outlook-js-1.9)
    *   [1.8](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=outlook-js-1.8)
    *   [1.7](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=outlook-js-1.7)
    *   [1.6](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=outlook-js-1.6)
    *   [1.5](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=outlook-js-1.5)
    *   [1.4](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=outlook-js-1.4)
    *   [1.3](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=outlook-js-1.3)
    *   [1.2](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=outlook-js-1.2)
    *   [1.1](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=outlook-js-1.1)

*   PowerPoint JavaScript API
    *   [Preview](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=powerpoint-js-preview)
    *   [1.10](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=powerpoint-js-1.10)
    *   [1.9](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=powerpoint-js-1.9)
    *   [1.8](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=powerpoint-js-1.8)
    *   [1.7](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=powerpoint-js-1.7)
    *   [1.6](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=powerpoint-js-1.6)
    *   [1.5](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=powerpoint-js-1.5)
    *   [1.4](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=powerpoint-js-1.4)
    *   [1.3](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=powerpoint-js-1.3)
    *   [1.2](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=powerpoint-js-1.2)
    *   [1.1](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=powerpoint-js-1.1)

*   [Visio JavaScript API 1.1](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=visio-js-1.1)
*   Word JavaScript API
    *   [Preview](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-preview)
    *   [Online only](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-online)
    *   [1.5 Desktop only](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-desktop-1.5)
    *   [1.4 Desktop only](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-desktop-1.4)
    *   [1.3 Desktop only](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-desktop-1.3)
    *   [1.2 Desktop only](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-desktop-1.2)
    *   [1.1 Desktop only](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-desktop-1.1)
    *   [1.5 Hidden Document](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-1.5-hidden-document)
    *   [1.4 Hidden Document](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-1.4-hidden-document)
    *   [1.3 Hidden Document](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-1.3-hidden-document)
    *   [1.9](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-1.9)
    *   [1.8](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-1.8)
    *   [1.7](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-1.7)
    *   [1.6](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-1.6)
    *   [1.5](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-1.5)
    *   [1.4](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-1.4)
    *   [1.3](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-1.3)
    *   [1.2](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-1.2)
    *   [1.1](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-1.1)

Search 

 Suggestions will filter as you type 

*   [Office Add-ins Documentation](https://learn.microsoft.com/en-us/office/dev/add-ins/?view=word-js-preview)
*   [About Office Add-ins](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/office-add-ins?view=word-js-preview)
*   Get started
*   Development lifecycle
*   Excel
*   OneNote
*   Outlook
*   PowerPoint
*   Project
*   Visio
*   Word
*   Transition from VSTO and COM
*   Resources
*   API reference
    *   [API reference overview](https://learn.microsoft.com/en-us/javascript/api/overview?view=word-js-preview)
    *   [Excel](https://learn.microsoft.com/en-us/javascript/api/excel?view=word-js-preview)
    *   [OneNote](https://learn.microsoft.com/en-us/javascript/api/onenote?view=word-js-preview)
    *   [Outlook](https://learn.microsoft.com/en-us/javascript/api/outlook?view=word-js-preview)
    *   [PowerPoint](https://learn.microsoft.com/en-us/javascript/api/powerpoint?view=word-js-preview)
    *   [Visio](https://learn.microsoft.com/en-us/javascript/api/visio?view=word-js-preview)
    *   Word
        *   [Word](https://learn.microsoft.com/en-us/javascript/api/word?view=word-js-preview)
        *   Enums
        *   [Annotation](https://learn.microsoft.com/en-us/javascript/api/word/word.annotation?view=word-js-preview)
        *   [AnnotationClickedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.annotationclickedeventargs?view=word-js-preview)
        *   [AnnotationCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.annotationcollection?view=word-js-preview)
        *   [AnnotationHoveredEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.annotationhoveredeventargs?view=word-js-preview)
        *   [AnnotationInsertedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.annotationinsertedeventargs?view=word-js-preview)
        *   [AnnotationPopupActionEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.annotationpopupactioneventargs?view=word-js-preview)
        *   [AnnotationRemovedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.annotationremovedeventargs?view=word-js-preview)
        *   [AnnotationSet](https://learn.microsoft.com/en-us/javascript/api/word/word.annotationset?view=word-js-preview)
        *   [Application](https://learn.microsoft.com/en-us/javascript/api/word/word.application?view=word-js-preview)
        *   [Bibliography](https://learn.microsoft.com/en-us/javascript/api/word/word.bibliography?view=word-js-preview)
        *   [Body](https://learn.microsoft.com/en-us/javascript/api/word/word.body?view=word-js-preview)
        *   [Bookmark](https://learn.microsoft.com/en-us/javascript/api/word/word.bookmark?view=word-js-preview)
        *   [BookmarkCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.bookmarkcollection?view=word-js-preview)
        *   [Border](https://learn.microsoft.com/en-us/javascript/api/word/word.border?view=word-js-preview)
        *   [BorderCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.bordercollection?view=word-js-preview)
        *   [BorderUniversal](https://learn.microsoft.com/en-us/javascript/api/word/word.borderuniversal?view=word-js-preview)
        *   [BorderUniversalCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.borderuniversalcollection?view=word-js-preview)
        *   [Break](https://learn.microsoft.com/en-us/javascript/api/word/word.break?view=word-js-preview)
        *   [BreakCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.breakcollection?view=word-js-preview)
        *   [BuildingBlock](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblock?view=word-js-preview)
        *   [BuildingBlockCategory](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblockcategory?view=word-js-preview)
        *   [BuildingBlockCategoryCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblockcategorycollection?view=word-js-preview)
        *   [BuildingBlockCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblockcollection?view=word-js-preview)
        *   [BuildingBlockEntryCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblockentrycollection?view=word-js-preview)
        *   [BuildingBlockGalleryContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblockgallerycontentcontrol?view=word-js-preview)
        *   [BuildingBlockTypeItem](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblocktypeitem?view=word-js-preview)
        *   [BuildingBlockTypeItemCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.buildingblocktypeitemcollection?view=word-js-preview)
        *   [Canvas](https://learn.microsoft.com/en-us/javascript/api/word/word.canvas?view=word-js-preview)
        *   [CheckboxContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.checkboxcontentcontrol?view=word-js-preview)
        *   [Coauthor](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthor?view=word-js-preview)
        *   [CoauthorCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthorcollection?view=word-js-preview)
        *   [Coauthoring](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthoring?view=word-js-preview)
        *   [CoauthoringLock](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthoringlock?view=word-js-preview)
        *   [CoauthoringLockAddOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthoringlockaddoptions?view=word-js-preview)
        *   [CoauthoringLockCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthoringlockcollection?view=word-js-preview)
        *   [CoauthoringUpdate](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthoringupdate?view=word-js-preview)
        *   [CoauthoringUpdateCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.coauthoringupdatecollection?view=word-js-preview)
        *   [ColorFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.colorformat?view=word-js-preview)
        *   [ComboBoxContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.comboboxcontentcontrol?view=word-js-preview)
        *   [Comment](https://learn.microsoft.com/en-us/javascript/api/word/word.comment?view=word-js-preview)
        *   [CommentCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.commentcollection?view=word-js-preview)
        *   [CommentContentRange](https://learn.microsoft.com/en-us/javascript/api/word/word.commentcontentrange?view=word-js-preview)
        *   [CommentDetail](https://learn.microsoft.com/en-us/javascript/api/word/word.commentdetail?view=word-js-preview)
        *   [CommentEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.commenteventargs?view=word-js-preview)
        *   [CommentReply](https://learn.microsoft.com/en-us/javascript/api/word/word.commentreply?view=word-js-preview)
        *   [CommentReplyCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.commentreplycollection?view=word-js-preview)
        *   [ConditionalStyle](https://learn.microsoft.com/en-us/javascript/api/word/word.conditionalstyle?view=word-js-preview)
        *   [Conflict](https://learn.microsoft.com/en-us/javascript/api/word/word.conflict?view=word-js-preview)
        *   [ConflictCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.conflictcollection?view=word-js-preview)
        *   [ContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrol?view=word-js-preview)
        *   [ContentControlAddedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontroladdedeventargs?view=word-js-preview)
        *   [ContentControlCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrolcollection?view=word-js-preview)
        *   [ContentControlDataChangedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontroldatachangedeventargs?view=word-js-preview)
        *   [ContentControlDeletedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontroldeletedeventargs?view=word-js-preview)
        *   [ContentControlEnteredEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrolenteredeventargs?view=word-js-preview)
        *   [ContentControlExitedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrolexitedeventargs?view=word-js-preview)
        *   [ContentControlListItem](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrollistitem?view=word-js-preview)
        *   [ContentControlListItemCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrollistitemcollection?view=word-js-preview)
        *   [ContentControlOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontroloptions?view=word-js-preview)
        *   [ContentControlPlaceholderOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrolplaceholderoptions?view=word-js-preview)
        *   [ContentControlSelectionChangedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.contentcontrolselectionchangedeventargs?view=word-js-preview)
        *   [Critique](https://learn.microsoft.com/en-us/javascript/api/word/word.critique?view=word-js-preview)
        *   [CritiqueAnnotation](https://learn.microsoft.com/en-us/javascript/api/word/word.critiqueannotation?view=word-js-preview)
        *   [CritiquePopupOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.critiquepopupoptions?view=word-js-preview)
        *   [CustomProperty](https://learn.microsoft.com/en-us/javascript/api/word/word.customproperty?view=word-js-preview)
        *   [CustomPropertyCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.custompropertycollection?view=word-js-preview)
        *   [CustomXmlAddNodeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmladdnodeoptions?view=word-js-preview)
        *   [CustomXmlAddSchemaOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmladdschemaoptions?view=word-js-preview)
        *   [CustomXmlAddValidationErrorOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmladdvalidationerroroptions?view=word-js-preview)
        *   [CustomXmlAppendChildNodeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlappendchildnodeoptions?view=word-js-preview)
        *   [CustomXmlInsertNodeBeforeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlinsertnodebeforeoptions?view=word-js-preview)
        *   [CustomXmlInsertSubtreeBeforeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlinsertsubtreebeforeoptions?view=word-js-preview)
        *   [CustomXmlNode](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlnode?view=word-js-preview)
        *   [CustomXmlNodeCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlnodecollection?view=word-js-preview)
        *   [CustomXmlPart](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlpart?view=word-js-preview)
        *   [CustomXmlPartCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlpartcollection?view=word-js-preview)
        *   [CustomXmlPartScopedCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlpartscopedcollection?view=word-js-preview)
        *   [CustomXmlPrefixMapping](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlprefixmapping?view=word-js-preview)
        *   [CustomXmlPrefixMappingCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlprefixmappingcollection?view=word-js-preview)
        *   [CustomXmlReplaceChildNodeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlreplacechildnodeoptions?view=word-js-preview)
        *   [CustomXmlSchema](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlschema?view=word-js-preview)
        *   [CustomXmlSchemaCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlschemacollection?view=word-js-preview)
        *   [CustomXmlValidationError](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlvalidationerror?view=word-js-preview)
        *   [CustomXmlValidationErrorCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.customxmlvalidationerrorcollection?view=word-js-preview)
        *   [DatePickerContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.datepickercontentcontrol?view=word-js-preview)
        *   [Document](https://learn.microsoft.com/en-us/javascript/api/word/word.document?view=word-js-preview)
        *   [DocumentCheckInOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentcheckinoptions?view=word-js-preview)
        *   [DocumentCheckInWithVersionOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentcheckinwithversionoptions?view=word-js-preview)
        *   [DocumentCheckSpellingOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentcheckspellingoptions?view=word-js-preview)
        *   [DocumentCompareOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentcompareoptions?view=word-js-preview)
        *   [DocumentCountNumberedItemsOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentcountnumbereditemsoptions?view=word-js-preview)
        *   [DocumentCreated](https://learn.microsoft.com/en-us/javascript/api/word/word.documentcreated?view=word-js-preview)
        *   [DocumentEndReviewOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentendreviewoptions?view=word-js-preview)
        *   [DocumentExportAsFixedFormat2Options](https://learn.microsoft.com/en-us/javascript/api/word/word.documentexportasfixedformat2options?view=word-js-preview)
        *   [DocumentExportAsFixedFormat3Options](https://learn.microsoft.com/en-us/javascript/api/word/word.documentexportasfixedformat3options?view=word-js-preview)
        *   [DocumentExportAsFixedFormatOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentexportasfixedformatoptions?view=word-js-preview)
        *   [DocumentFollowHyperlinkOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentfollowhyperlinkoptions?view=word-js-preview)
        *   [DocumentLibraryVersion](https://learn.microsoft.com/en-us/javascript/api/word/word.documentlibraryversion?view=word-js-preview)
        *   [DocumentLibraryVersionCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.documentlibraryversioncollection?view=word-js-preview)
        *   [DocumentMergeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentmergeoptions?view=word-js-preview)
        *   [DocumentPrintOutOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentprintoutoptions?view=word-js-preview)
        *   [DocumentProperties](https://learn.microsoft.com/en-us/javascript/api/word/word.documentproperties?view=word-js-preview)
        *   [DocumentProtectOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentprotectoptions?view=word-js-preview)
        *   [DocumentRangeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentrangeoptions?view=word-js-preview)
        *   [DocumentReplyWithChangesOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentreplywithchangesoptions?view=word-js-preview)
        *   [DocumentSendFaxOverInternetOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentsendfaxoverinternetoptions?view=word-js-preview)
        *   [DocumentSendForReviewOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.documentsendforreviewoptions?view=word-js-preview)
        *   [DropCap](https://learn.microsoft.com/en-us/javascript/api/word/word.dropcap?view=word-js-preview)
        *   [DropDownListContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.dropdownlistcontentcontrol?view=word-js-preview)
        *   [Editor](https://learn.microsoft.com/en-us/javascript/api/word/word.editor?view=word-js-preview)
        *   [EditorCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.editorcollection?view=word-js-preview)
        *   [Field](https://learn.microsoft.com/en-us/javascript/api/word/word.field?view=word-js-preview)
        *   [FieldCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.fieldcollection?view=word-js-preview)
        *   [FillFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.fillformat?view=word-js-preview)
        *   [Font](https://learn.microsoft.com/en-us/javascript/api/word/word.font?view=word-js-preview)
        *   [FontNameCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.fontnamecollection?view=word-js-preview)
        *   [Frame](https://learn.microsoft.com/en-us/javascript/api/word/word.frame?view=word-js-preview)
        *   [FrameCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.framecollection?view=word-js-preview)
        *   [GetTextOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.gettextoptions?view=word-js-preview)
        *   [GlowFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.glowformat?view=word-js-preview)
        *   [GoToOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.gotooptions?view=word-js-preview)
        *   [GroupContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.groupcontentcontrol?view=word-js-preview)
        *   [HeadingStyle](https://learn.microsoft.com/en-us/javascript/api/word/word.headingstyle?view=word-js-preview)
        *   [HeadingStyleCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.headingstylecollection?view=word-js-preview)
        *   [HtmlDivision](https://learn.microsoft.com/en-us/javascript/api/word/word.htmldivision?view=word-js-preview)
        *   [HtmlDivisionCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.htmldivisioncollection?view=word-js-preview)
        *   [Hyperlink](https://learn.microsoft.com/en-us/javascript/api/word/word.hyperlink?view=word-js-preview)
        *   [HyperlinkAddOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.hyperlinkaddoptions?view=word-js-preview)
        *   [HyperlinkCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.hyperlinkcollection?view=word-js-preview)
        *   [Index](https://learn.microsoft.com/en-us/javascript/api/word/word.index?view=word-js-preview)
        *   [IndexAddOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.indexaddoptions?view=word-js-preview)
        *   [IndexCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.indexcollection?view=word-js-preview)
        *   [IndexMarkAllEntriesOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.indexmarkallentriesoptions?view=word-js-preview)
        *   [InlinePicture](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicture?view=word-js-preview)
        *   [InlinePictureCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.inlinepicturecollection?view=word-js-preview)
        *   [InsertFileOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.insertfileoptions?view=word-js-preview)
        *   [InsertShapeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.insertshapeoptions?view=word-js-preview)
        *   [LineFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.lineformat?view=word-js-preview)
        *   [LineNumbering](https://learn.microsoft.com/en-us/javascript/api/word/word.linenumbering?view=word-js-preview)
        *   [LinkFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.linkformat?view=word-js-preview)
        *   [List](https://learn.microsoft.com/en-us/javascript/api/word/word.list?view=word-js-preview)
        *   [ListCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.listcollection?view=word-js-preview)
        *   [ListFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.listformat?view=word-js-preview)
        *   [ListFormatCountNumberedItemsOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.listformatcountnumbereditemsoptions?view=word-js-preview)
        *   [ListItem](https://learn.microsoft.com/en-us/javascript/api/word/word.listitem?view=word-js-preview)
        *   [ListLevel](https://learn.microsoft.com/en-us/javascript/api/word/word.listlevel?view=word-js-preview)
        *   [ListLevelCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.listlevelcollection?view=word-js-preview)
        *   [ListTemplate](https://learn.microsoft.com/en-us/javascript/api/word/word.listtemplate?view=word-js-preview)
        *   [ListTemplateAddOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.listtemplateaddoptions?view=word-js-preview)
        *   [ListTemplateApplyOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.listtemplateapplyoptions?view=word-js-preview)
        *   [ListTemplateCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.listtemplatecollection?view=word-js-preview)
        *   [ListTemplateGallery](https://learn.microsoft.com/en-us/javascript/api/word/word.listtemplategallery?view=word-js-preview)
        *   [ListTemplateGalleryCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.listtemplategallerycollection?view=word-js-preview)
        *   [NoteItem](https://learn.microsoft.com/en-us/javascript/api/word/word.noteitem?view=word-js-preview)
        *   [NoteItemCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.noteitemcollection?view=word-js-preview)
        *   [OleFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.oleformat?view=word-js-preview)
        *   [Page](https://learn.microsoft.com/en-us/javascript/api/word/word.page?view=word-js-preview)
        *   [PageCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.pagecollection?view=word-js-preview)
        *   [PageSetup](https://learn.microsoft.com/en-us/javascript/api/word/word.pagesetup?view=word-js-preview)
        *   [Pane](https://learn.microsoft.com/en-us/javascript/api/word/word.pane?view=word-js-preview)
        *   [PaneCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.panecollection?view=word-js-preview)
        *   [Paragraph](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraph?view=word-js-preview)
        *   [ParagraphAddedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraphaddedeventargs?view=word-js-preview)
        *   [ParagraphChangedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraphchangedeventargs?view=word-js-preview)
        *   [ParagraphCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraphcollection?view=word-js-preview)
        *   [ParagraphDeletedEventArgs](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraphdeletedeventargs?view=word-js-preview)
        *   [ParagraphFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.paragraphformat?view=word-js-preview)
        *   [PictureContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.picturecontentcontrol?view=word-js-preview)
        *   [Range](https://learn.microsoft.com/en-us/javascript/api/word/word.range?view=word-js-preview)
        *   [RangeCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.rangecollection?view=word-js-preview)
        *   [RangeScopedCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.rangescopedcollection?view=word-js-preview)
        *   [ReadabilityStatistic](https://learn.microsoft.com/en-us/javascript/api/word/word.readabilitystatistic?view=word-js-preview)
        *   [ReadabilityStatisticCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.readabilitystatisticcollection?view=word-js-preview)
        *   [ReflectionFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.reflectionformat?view=word-js-preview)
        *   [RepeatingSectionContentControl](https://learn.microsoft.com/en-us/javascript/api/word/word.repeatingsectioncontentcontrol?view=word-js-preview)
        *   [RepeatingSectionItem](https://learn.microsoft.com/en-us/javascript/api/word/word.repeatingsectionitem?view=word-js-preview)
        *   [RepeatingSectionItemCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.repeatingsectionitemcollection?view=word-js-preview)
        *   [RequestContext](https://learn.microsoft.com/en-us/javascript/api/word/word.requestcontext?view=word-js-preview)
        *   [Reviewer](https://learn.microsoft.com/en-us/javascript/api/word/word.reviewer?view=word-js-preview)
        *   [ReviewerCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.reviewercollection?view=word-js-preview)
        *   [Revision](https://learn.microsoft.com/en-us/javascript/api/word/word.revision?view=word-js-preview)
        *   [RevisionCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.revisioncollection?view=word-js-preview)
        *   [RevisionsFilter](https://learn.microsoft.com/en-us/javascript/api/word/word.revisionsfilter?view=word-js-preview)
        *   [SearchOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.searchoptions?view=word-js-preview)
        *   [Section](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-preview)
        *   [SectionCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.sectioncollection?view=word-js-preview)
        *   [Selection](https://learn.microsoft.com/en-us/javascript/api/word/word.selection?view=word-js-preview)
        *   [SelectionConvertToTableOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectionconverttotableoptions?view=word-js-preview)
        *   [SelectionDeleteOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectiondeleteoptions?view=word-js-preview)
        *   [SelectionInsertDateTimeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectioninsertdatetimeoptions?view=word-js-preview)
        *   [SelectionInsertFormulaOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectioninsertformulaoptions?view=word-js-preview)
        *   [SelectionInsertSymbolOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectioninsertsymboloptions?view=word-js-preview)
        *   [SelectionMoveLeftRightOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectionmoveleftrightoptions?view=word-js-preview)
        *   [SelectionMoveOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectionmoveoptions?view=word-js-preview)
        *   [SelectionMoveStartEndOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectionmovestartendoptions?view=word-js-preview)
        *   [SelectionMoveUpDownOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectionmoveupdownoptions?view=word-js-preview)
        *   [SelectionNextOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectionnextoptions?view=word-js-preview)
        *   [SelectionPreviousOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectionpreviousoptions?view=word-js-preview)
        *   [SelectNodesOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectnodesoptions?view=word-js-preview)
        *   [SelectSingleNodeOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.selectsinglenodeoptions?view=word-js-preview)
        *   [Setting](https://learn.microsoft.com/en-us/javascript/api/word/word.setting?view=word-js-preview)
        *   [SettingCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.settingcollection?view=word-js-preview)
        *   [Shading](https://learn.microsoft.com/en-us/javascript/api/word/word.shading?view=word-js-preview)
        *   [ShadingUniversal](https://learn.microsoft.com/en-us/javascript/api/word/word.shadinguniversal?view=word-js-preview)
        *   [ShadowFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.shadowformat?view=word-js-preview)
        *   [Shape](https://learn.microsoft.com/en-us/javascript/api/word/word.shape?view=word-js-preview)
        *   [ShapeCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.shapecollection?view=word-js-preview)
        *   [ShapeFill](https://learn.microsoft.com/en-us/javascript/api/word/word.shapefill?view=word-js-preview)
        *   [ShapeGroup](https://learn.microsoft.com/en-us/javascript/api/word/word.shapegroup?view=word-js-preview)
        *   [ShapeTextWrap](https://learn.microsoft.com/en-us/javascript/api/word/word.shapetextwrap?view=word-js-preview)
        *   [Source](https://learn.microsoft.com/en-us/javascript/api/word/word.source?view=word-js-preview)
        *   [SourceCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.sourcecollection?view=word-js-preview)
        *   [Style](https://learn.microsoft.com/en-us/javascript/api/word/word.style?view=word-js-preview)
        *   [StyleCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.stylecollection?view=word-js-preview)
        *   [Table](https://learn.microsoft.com/en-us/javascript/api/word/word.table?view=word-js-preview)
        *   [TableAutoFormatOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tableautoformatoptions?view=word-js-preview)
        *   [TableBorder](https://learn.microsoft.com/en-us/javascript/api/word/word.tableborder?view=word-js-preview)
        *   [TableCell](https://learn.microsoft.com/en-us/javascript/api/word/word.tablecell?view=word-js-preview)
        *   [TableCellCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tablecellcollection?view=word-js-preview)
        *   [TableCellCollectionSplitOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tablecellcollectionsplitoptions?view=word-js-preview)
        *   [TableCellFormulaOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tablecellformulaoptions?view=word-js-preview)
        *   [TableCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tablecollection?view=word-js-preview)
        *   [TableColumn](https://learn.microsoft.com/en-us/javascript/api/word/word.tablecolumn?view=word-js-preview)
        *   [TableColumnCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tablecolumncollection?view=word-js-preview)
        *   [TableConvertToTextOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tableconverttotextoptions?view=word-js-preview)
        *   [TableOfAuthorities](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofauthorities?view=word-js-preview)
        *   [TableOfAuthoritiesAddOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofauthoritiesaddoptions?view=word-js-preview)
        *   [TableOfAuthoritiesCategory](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofauthoritiescategory?view=word-js-preview)
        *   [TableOfAuthoritiesCategoryCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofauthoritiescategorycollection?view=word-js-preview)
        *   [TableOfAuthoritiesCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofauthoritiescollection?view=word-js-preview)
        *   [TableOfAuthoritiesMarkCitationOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofauthoritiesmarkcitationoptions?view=word-js-preview)
        *   [TableOfContents](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofcontents?view=word-js-preview)
        *   [TableOfContentsAddOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofcontentsaddoptions?view=word-js-preview)
        *   [TableOfContentsCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofcontentscollection?view=word-js-preview)
        *   [TableOfContentsMarkEntryOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tableofcontentsmarkentryoptions?view=word-js-preview)
        *   [TableOfFigures](https://learn.microsoft.com/en-us/javascript/api/word/word.tableoffigures?view=word-js-preview)
        *   [TableOfFiguresAddOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tableoffiguresaddoptions?view=word-js-preview)
        *   [TableOfFiguresCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tableoffigurescollection?view=word-js-preview)
        *   [TableRow](https://learn.microsoft.com/en-us/javascript/api/word/word.tablerow?view=word-js-preview)
        *   [TableRowCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tablerowcollection?view=word-js-preview)
        *   [TableSortOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tablesortoptions?view=word-js-preview)
        *   [TableStyle](https://learn.microsoft.com/en-us/javascript/api/word/word.tablestyle?view=word-js-preview)
        *   [TabStop](https://learn.microsoft.com/en-us/javascript/api/word/word.tabstop?view=word-js-preview)
        *   [TabStopAddOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.tabstopaddoptions?view=word-js-preview)
        *   [TabStopCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.tabstopcollection?view=word-js-preview)
        *   [Template](https://learn.microsoft.com/en-us/javascript/api/word/word.template?view=word-js-preview)
        *   [TemplateCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.templatecollection?view=word-js-preview)
        *   [TextColumn](https://learn.microsoft.com/en-us/javascript/api/word/word.textcolumn?view=word-js-preview)
        *   [TextColumnAddOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.textcolumnaddoptions?view=word-js-preview)
        *   [TextColumnCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.textcolumncollection?view=word-js-preview)
        *   [TextFrame](https://learn.microsoft.com/en-us/javascript/api/word/word.textframe?view=word-js-preview)
        *   [ThreeDimensionalFormat](https://learn.microsoft.com/en-us/javascript/api/word/word.threedimensionalformat?view=word-js-preview)
        *   [TrackedChange](https://learn.microsoft.com/en-us/javascript/api/word/word.trackedchange?view=word-js-preview)
        *   [TrackedChangeCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.trackedchangecollection?view=word-js-preview)
        *   [View](https://learn.microsoft.com/en-us/javascript/api/word/word.view?view=word-js-preview)
        *   [WebSettings](https://learn.microsoft.com/en-us/javascript/api/word/word.websettings?view=word-js-preview)
        *   [Window](https://learn.microsoft.com/en-us/javascript/api/word/word.window?view=word-js-preview)
        *   [WindowCloseOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.windowcloseoptions?view=word-js-preview)
        *   [WindowCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.windowcollection?view=word-js-preview)
        *   [WindowPageScrollOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.windowpagescrolloptions?view=word-js-preview)
        *   [WindowScrollOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.windowscrolloptions?view=word-js-preview)
        *   [XmlMapping](https://learn.microsoft.com/en-us/javascript/api/word/word.xmlmapping?view=word-js-preview)
        *   [XmlNode](https://learn.microsoft.com/en-us/javascript/api/word/word.xmlnode?view=word-js-preview)
        *   [XmlNodeCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.xmlnodecollection?view=word-js-preview)
        *   [XmlNodeSetValidationErrorOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.xmlnodesetvalidationerroroptions?view=word-js-preview)
        *   [XmlSetMappingOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.xmlsetmappingoptions?view=word-js-preview)

    *   Common APIs

*   Add-in only manifest reference
*   Requirement sets

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/?view=word-js-preview "Learn")
2.   [API reference](https://learn.microsoft.com/en-us/javascript/api/overview?view=word-js-preview "API reference")
3.   [Word](https://learn.microsoft.com/en-us/javascript/api/word?view=word-js-preview "Word")

1.   [Learn](https://learn.microsoft.com/en-us/?view=word-js-preview)
2.   [API reference](https://learn.microsoft.com/en-us/javascript/api/overview?view=word-js-preview)
3.   [Word](https://learn.microsoft.com/en-us/javascript/api/word?view=word-js-preview)

Ask Learn Ask Learn

Reading mode Table of contents[Read in English](https://learn.microsoft.com/en-us/javascript/api/word/word.section?view=word-js-preview)Add to Collections Add to plan[Edit](https://learn.microsoft.com/en-us/javascript/api/word/word.section)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/javascript/api/word/word.section#) or [changing directories](https://learn.microsoft.com/en-us/javascript/api/word/word.section).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/javascript/api/word/word.section).

# Word.Section class

Package:[word](https://learn.microsoft.com/en-us/javascript/api/word)

## In this article

1.   [Remarks](https://learn.microsoft.com/en-us/javascript/api/word/word.section#remarks)
2.   [Properties](https://learn.microsoft.com/en-us/javascript/api/word/word.section#properties)
3.   [Methods](https://learn.microsoft.com/en-us/javascript/api/word/word.section#methods)
4.   [Property Details](https://learn.microsoft.com/en-us/javascript/api/word/word.section#property-details)
5.   [Method Details](https://learn.microsoft.com/en-us/javascript/api/word/word.section#method-details)

Represents a section in a Word document.

Extends

[OfficeExtension.ClientObject](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientobject)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#remarks)
## Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#used-by)
#### Used by

*   [Word.Body](https://learn.microsoft.com/en-us/javascript/api/word/word.body): [parentSection](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-parentsection-member), [parentSectionOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.body#word-word-body-parentsectionornullobject-member)
*   [Word.SectionCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.sectioncollection): [getFirst](https://learn.microsoft.com/en-us/javascript/api/word/word.sectioncollection#word-word-sectioncollection-getfirst-member(1)), [getFirstOrNullObject](https://learn.microsoft.com/en-us/javascript/api/word/word.sectioncollection#word-word-sectioncollection-getfirstornullobject-member(1)), [items](https://learn.microsoft.com/en-us/javascript/api/word/word.sectioncollection#word-word-sectioncollection-items-member)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#examples)
#### Examples

 TypeScript 

Copy

```TypeScript
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/insert-section-breaks.yaml

// Inserts a section break on the next page.
await Word.run(async (context) => {
  const body: Word.Body = context.document.body;
  body.insertBreak(Word.BreakType.sectionNext, Word.InsertLocation.end);

  await context.sync();

  console.log("Inserted section break on next page.");
});
```

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#properties)
## Properties

Expand table

[body](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-body-member)Gets the `Body` object of the section. This doesn't include the header, footer, and other section metadata.
[borders](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-borders-member)Returns a `BorderUniversalCollection` object that represents all the borders in the section.
[context](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-context-member)The request context associated with the object. This connects the add-in's process to the Office host application's process.
[page Setup](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-pagesetup-member)Returns a `PageSetup` object that's associated with the section.
[protected For Forms](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-protectedforforms-member)Specifies if the section is protected for forms.

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#methods)
## Methods

Expand table

[get Footer(type)](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-getfooter-member(1))Gets one of the section's footers.
[get Footer(type)](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-getfooter-member(2))Gets one of the section's footers.
[get Header(type)](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-getheader-member(1))Gets one of the section's headers.
[get Header(type)](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-getheader-member(2))Gets one of the section's headers.
[get Next()](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-getnext-member(1))Gets the next section. Throws an `ItemNotFound` error if this section is the last one.
[get Next OrNull Object()](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-getnextornullobject-member(1))Gets the next section. If this section is the last one, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).
[load(options)](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-load-member(1))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[load(property Names)](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-load-member(2))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[load(property Names And Paths)](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-load-member(3))Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.
[set(properties, options)](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-set-member(1))Sets multiple properties of an object at the same time. You can pass either a plain object with the appropriate properties, or another API object of the same type.
[set(properties)](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-set-member(2))Sets multiple properties on the object at the same time, based on an existing loaded object.
[toJSON()](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-tojson-member(1))Overrides the JavaScript `toJSON()` method in order to provide more useful output when an API object is passed to `JSON.stringify()`. (`JSON.stringify`, in turn, calls the `toJSON` method of the object that's passed to it.) Whereas the original `Word.Section` object is an API object, the `toJSON` method returns a plain JavaScript object (typed as `Word.Interfaces.SectionData`) that contains shallow copies of any loaded child properties from the original object.
[track()](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-track-member(1))Track the object for automatic adjustment based on surrounding changes in the document. This call is a shorthand for [context.trackedObjects.add(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). If you're using this object across `.sync` calls and outside the sequential execution of a ".run" batch, and get an "InvalidObjectPath" error when setting a property or invoking a method on the object, you need to add the object to the tracked object collection when the object was first created. If this object is part of a collection, you should also track the parent collection.
[untrack()](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-untrack-member(1))Release the memory associated with this object, if it has previously been tracked. This call is shorthand for [context.trackedObjects.remove(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). Having many tracked objects slows down the host application, so please remember to free any objects you add, once you're done using them. You'll need to call `context.sync()` before the memory release takes effect.

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#property-details)
## Property Details

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-body-member)
### body

Gets the `Body` object of the section. This doesn't include the header, footer, and other section metadata.

 TypeScript 

Copy

```typescript
readonly body: Word.Body;
```

#### Property Value

[Word.Body](https://learn.microsoft.com/en-us/javascript/api/word/word.body)

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-borders-member)
### borders

Returns a `BorderUniversalCollection` object that represents all the borders in the section.

 TypeScript 

Copy

```typescript
readonly borders: Word.BorderUniversalCollection;
```

#### Property Value

[Word.BorderUniversalCollection](https://learn.microsoft.com/en-us/javascript/api/word/word.borderuniversalcollection)

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-context-member)
### context

The request context associated with the object. This connects the add-in's process to the Office host application's process.

 TypeScript 

Copy

```typescript
context: RequestContext;
```

#### Property Value

[Word.RequestContext](https://learn.microsoft.com/en-us/javascript/api/word/word.requestcontext)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-pagesetup-member)
### page Setup

Returns a `PageSetup` object that's associated with the section.

 TypeScript 

Copy

```typescript
readonly pageSetup: Word.PageSetup;
```

#### Property Value

[Word.PageSetup](https://learn.microsoft.com/en-us/javascript/api/word/word.pagesetup)

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-protectedforforms-member)
### protected For Forms

Specifies if the section is protected for forms.

 TypeScript 

Copy

```typescript
protectedForForms: boolean;
```

#### Property Value

boolean

#### Remarks

[API set: WordApiDesktop 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#method-details)
## Method Details

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-getfooter-member(1))
### get Footer(type)

Gets one of the section's footers.

 TypeScript 

Copy

```typescript
getFooter(type: Word.HeaderFooterType): Word.Body;
```

#### Parameters

type[Word.HeaderFooterType](https://learn.microsoft.com/en-us/javascript/api/word/word.headerfootertype)
The type of footer to return. This value must be: `primary`, `firstPage`, or `evenPages`.

#### Returns

[Word.Body](https://learn.microsoft.com/en-us/javascript/api/word/word.body)

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

 TypeScript 

Copy

```TypeScript
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
    
    // Create a proxy sectionsCollection object.
    const mySections = context.document.sections;
    
    // Queue a command to load the sections.
    mySections.load('body/style');
    
    // Synchronize the document state by executing the queued commands, 
    // and return a promise to indicate task completion.
    await context.sync();
        
    // Create a proxy object the primary footer of the first section.
    // Note that the footer is a body object.
    const myFooter = mySections.items[0].getFooter(Word.HeaderFooterType.primary);
    
    // Queue a command to insert text at the end of the footer.
    myFooter.insertText("This is a footer.", Word.InsertLocation.end);
    
    // Queue a command to wrap the header in a content control.
    myFooter.insertContentControl();
                            
    // Synchronize the document state by executing the queued commands, 
    // and return a promise to indicate task completion.
    await context.sync();
    console.log("Added a footer to the first section.");   
});
```

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-getfooter-member(2))
### get Footer(type)

Gets one of the section's footers.

 TypeScript 

Copy

```typescript
getFooter(type: "Primary" | "FirstPage" | "EvenPages"): Word.Body;
```

#### Parameters

type
"Primary" | "FirstPage" | "EvenPages"

The type of footer to return. This value must be: `primary`, `firstPage`, or `evenPages`.

#### Returns

[Word.Body](https://learn.microsoft.com/en-us/javascript/api/word/word.body)

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

 TypeScript 

Copy

```TypeScript
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/insert-header-and-footer.yaml

await Word.run(async (context) => {
  context.document.sections
    .getFirst()
    .getFooter("Primary")
    .insertParagraph("This is a primary footer.", "End");

  await context.sync();
});
```

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-getheader-member(1))
### get Header(type)

Gets one of the section's headers.

 TypeScript 

Copy

```typescript
getHeader(type: Word.HeaderFooterType): Word.Body;
```

#### Parameters

type[Word.HeaderFooterType](https://learn.microsoft.com/en-us/javascript/api/word/word.headerfootertype)
The type of header to return. This value must be: `primary`, `firstPage`, or `evenPages`.

#### Returns

[Word.Body](https://learn.microsoft.com/en-us/javascript/api/word/word.body)

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

 TypeScript 

Copy

```TypeScript
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/insert-header-and-footer.yaml

await Word.run(async (context) => {
  context.document.sections
    .getFirst()
    .getHeader(Word.HeaderFooterType.primary)
    .insertParagraph("This is a primary header.", "End");

  await context.sync();
});
```

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-getheader-member(2))
### get Header(type)

Gets one of the section's headers.

 TypeScript 

Copy

```typescript
getHeader(type: "Primary" | "FirstPage" | "EvenPages"): Word.Body;
```

#### Parameters

type
"Primary" | "FirstPage" | "EvenPages"

The type of header to return. This value must be: `primary`, `firstPage`, or `evenPages`.

#### Returns

[Word.Body](https://learn.microsoft.com/en-us/javascript/api/word/word.body)

#### Remarks

[API set: WordApi 1.1](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

#### Examples

 TypeScript 

Copy

```TypeScript
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
    
    // Create a proxy sectionsCollection object.
    const mySections = context.document.sections;
    
    // Queue a command to load the sections.
    mySections.load('body/style');
    
    // Synchronize the document state by executing the queued commands, 
    // and return a promise to indicate task completion.
    await context.sync();
    
    // Create a proxy object the primary header of the first section.
    // Note that the header is a body object.
    const myHeader = mySections.items[0].getHeader("Primary");
    
    // Queue a command to insert text at the end of the header.
    myHeader.insertText("This is a header.", Word.InsertLocation.end);
    
    // Queue a command to wrap the header in a content control.
    myHeader.insertContentControl();
                            
    // Synchronize the document state by executing the queued commands, 
    // and return a promise to indicate task completion.
    await context.sync();
    console.log("Added a header to the first section.");
});
```

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-getnext-member(1))
### get Next()

Gets the next section. Throws an `ItemNotFound` error if this section is the last one.

 TypeScript 

Copy

```typescript
getNext(): Word.Section;
```

#### Returns

[Word.Section](https://learn.microsoft.com/en-us/javascript/api/word/word.section)

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-getnextornullobject-member(1))
### get Next OrNull Object()

Gets the next section. If this section is the last one, then this method will return an object with its `isNullObject` property set to `true`. For further information, see [*OrNullObject methods and properties](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model#ornullobject-methods-and-properties).

 TypeScript 

Copy

```typescript
getNextOrNullObject(): Word.Section;
```

#### Returns

[Word.Section](https://learn.microsoft.com/en-us/javascript/api/word/word.section)

#### Remarks

[API set: WordApi 1.3](https://learn.microsoft.com/en-us/javascript/api/requirement-sets/word/word-api-requirement-sets)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-load-member(1))
### load(options)

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

 TypeScript 

Copy

```typescript
load(options?: Word.Interfaces.SectionLoadOptions): Word.Section;
```

#### Parameters

options[Word.Interfaces.SectionLoadOptions](https://learn.microsoft.com/en-us/javascript/api/word/word.interfaces.sectionloadoptions)
Provides options for which properties of the object to load.

#### Returns

[Word.Section](https://learn.microsoft.com/en-us/javascript/api/word/word.section)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-load-member(2))
### load(property Names)

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

 TypeScript 

Copy

```typescript
load(propertyNames?: string | string[]): Word.Section;
```

#### Parameters

propertyNames
string | string[]

A comma-delimited string or an array of strings that specify the properties to load.

#### Returns

[Word.Section](https://learn.microsoft.com/en-us/javascript/api/word/word.section)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-load-member(3))
### load(property Names And Paths)

Queues up a command to load the specified properties of the object. You must call `context.sync()` before reading the properties.

 TypeScript 

Copy

```typescript
load(propertyNamesAndPaths?: {
            select?: string;
            expand?: string;
        }): Word.Section;
```

#### Parameters

propertyNamesAndPaths
{ select?: string; expand?: string; }

`propertyNamesAndPaths.select` is a comma-delimited string that specifies the properties to load, and `propertyNamesAndPaths.expand` is a comma-delimited string that specifies the navigation properties to load.

#### Returns

[Word.Section](https://learn.microsoft.com/en-us/javascript/api/word/word.section)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-set-member(1))
### set(properties, options)

Sets multiple properties of an object at the same time. You can pass either a plain object with the appropriate properties, or another API object of the same type.

 TypeScript 

Copy

```typescript
set(properties: Interfaces.SectionUpdateData, options?: OfficeExtension.UpdateOptions): void;
```

#### Parameters

properties[Word.Interfaces.SectionUpdateData](https://learn.microsoft.com/en-us/javascript/api/word/word.interfaces.sectionupdatedata)
A JavaScript object with properties that are structured isomorphically to the properties of the object on which the method is called.

options[OfficeExtension.UpdateOptions](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.updateoptions)
Provides an option to suppress errors if the properties object tries to set any read-only properties.

#### Returns

void

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-set-member(2))
### set(properties)

Sets multiple properties on the object at the same time, based on an existing loaded object.

 TypeScript 

Copy

```typescript
set(properties: Word.Section): void;
```

#### Parameters

properties[Word.Section](https://learn.microsoft.com/en-us/javascript/api/word/word.section)

#### Returns

void

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-tojson-member(1))
### toJSON()

Overrides the JavaScript `toJSON()` method in order to provide more useful output when an API object is passed to `JSON.stringify()`. (`JSON.stringify`, in turn, calls the `toJSON` method of the object that's passed to it.) Whereas the original `Word.Section` object is an API object, the `toJSON` method returns a plain JavaScript object (typed as `Word.Interfaces.SectionData`) that contains shallow copies of any loaded child properties from the original object.

 TypeScript 

Copy

```typescript
toJSON(): Word.Interfaces.SectionData;
```

#### Returns

[Word.Interfaces.SectionData](https://learn.microsoft.com/en-us/javascript/api/word/word.interfaces.sectiondata)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-track-member(1))
### track()

Track the object for automatic adjustment based on surrounding changes in the document. This call is a shorthand for [context.trackedObjects.add(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). If you're using this object across `.sync` calls and outside the sequential execution of a ".run" batch, and get an "InvalidObjectPath" error when setting a property or invoking a method on the object, you need to add the object to the tracked object collection when the object was first created. If this object is part of a collection, you should also track the parent collection.

 TypeScript 

Copy

```typescript
track(): Word.Section;
```

#### Returns

[Word.Section](https://learn.microsoft.com/en-us/javascript/api/word/word.section)

[](https://learn.microsoft.com/en-us/javascript/api/word/word.section#word-word-section-untrack-member(1))
### untrack()

Release the memory associated with this object, if it has previously been tracked. This call is shorthand for [context.trackedObjects.remove(thisObject)](https://learn.microsoft.com/en-us/javascript/api/office/officeextension.clientrequestcontext#office-officeextension-clientrequestcontext-trackedobjects-member). Having many tracked objects slows down the host application, so please remember to free any objects you add, once you're done using them. You'll need to call `context.sync()` before the memory release takes effect.

 TypeScript 

Copy

```typescript
untrack(): Word.Section;
```

#### Returns

[Word.Section](https://learn.microsoft.com/en-us/javascript/api/word/word.section)

 Collaborate with us on GitHub 

 The source for this content can be found on GitHub, where you can also create and review issues and pull requests. For more information, see [our contributor guide](https://github.com/OfficeDev/office-js-docs-reference/blob/main/Contributing.md). 

Office Add-ins feedback

Office Add-ins is an open source project. Select a link to provide feedback:

[Open a documentation issue](https://github.com/OfficeDev/office-js-docs-reference/issues/new?template=3_customer-feedback.yml&pageUrl=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fjavascript%2Fapi%2Fword%2Fword.section%3Fview%3Dword-js-preview&pageQueryParams=%3Fview%3Dword-js-preview&contentSourceUrl=https%3A%2F%2Fgithub.com%2FOfficeDev%2Foffice-js-docs-reference%2Fblob%2Flive%2Fdocs%2Fdocs-ref-autogen%2Fword%2Fword%2Fword.section.yml&documentVersionIndependentId=c88d2c75-ea01-2dba-bbbb-791de41e1837&platformId=d85c6c66-17be-9ff2-5171-165636c30b3c&feedback=%0A%0A%5BEnter+feedback+here%5D%0A&author=%40o365devx&metadata=*+ID%3A+4e387738-e6fd-1a29-d7e4-3cee0ee81593%0A*+PlatformId%3A+d85c6c66-17be-9ff2-5171-165636c30b3c+%0A*+Service%3A+**word**%0A*+Sub-service%3A+**add-ins**)[Provide product feedback](https://learn.microsoft.com/answers/tags/321/office-development)

* * *

## Feedback

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

## In this article

1.   [Remarks](https://learn.microsoft.com/en-us/javascript/api/word/word.section#remarks)
2.   [Properties](https://learn.microsoft.com/en-us/javascript/api/word/word.section#properties)
3.   [Methods](https://learn.microsoft.com/en-us/javascript/api/word/word.section#methods)
4.   [Property Details](https://learn.microsoft.com/en-us/javascript/api/word/word.section#property-details)
5.   [Method Details](https://learn.microsoft.com/en-us/javascript/api/word/word.section#method-details)

Was this page helpful?

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

## Ask Learn

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/javascript/api/word/word.section#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Fjavascript%2Fapi%2Fword%2Fword.section%3Fview%3Dword-js-preview)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/javascript/api/word/word.document
---
Title: Word.Document class - Office Add-ins

URL Source: https://learn.microsoft.com/en-us/javascript/api/word/word.document

Markdown Content:
Skip to main content
Skip to in-page navigation
Skip to Ask Learn chat experience
Microsoft Build 2026

June 2-3, 2026

Learn more
Dismiss alert
Learn
Documentation
Training & Labs
Q&A
Topics
Sign in
Office Add-ins
Guides
Office applications
Resources
Free account
Version
Word JavaScript API Preview
Search
Office Add-ins Documentation
About Office Add-ins
Get started
Development lifecycle
Excel
OneNote
Outlook
PowerPoint
Project
Visio
Word
Transition from VSTO and COM
Resources
API reference
API reference overview
Excel
OneNote
Outlook
PowerPoint
Visio
Word
Word
Enums
Annotation
AnnotationClickedEventArgs
AnnotationCollection
AnnotationHoveredEventArgs
AnnotationInsertedEventArgs
AnnotationPopupActionEventArgs
AnnotationRemovedEventArgs
AnnotationSet
Application
Bibliography
Body
Bookmark
BookmarkCollection
Border
BorderCollection
BorderUniversal
BorderUniversalCollection
Break
BreakCollection
BuildingBlock
BuildingBlockCategory
BuildingBlockCategoryCollection
BuildingBlockCollection
BuildingBlockEntryCollection
BuildingBlockGalleryContentControl
BuildingBlockTypeItem
BuildingBlockTypeItemCollection
Canvas
CheckboxContentControl
Coauthor
CoauthorCollection
Coauthoring
CoauthoringLock
CoauthoringLockAddOptions
CoauthoringLockCollection
CoauthoringUpdate
CoauthoringUpdateCollection
ColorFormat
ComboBoxContentControl
Comment
CommentCollection
CommentContentRange
CommentDetail
CommentEventArgs
CommentReply
CommentReplyCollection
ConditionalStyle
Conflict
ConflictCollection
ContentControl
ContentControlAddedEventArgs
ContentControlCollection
ContentControlDataChangedEventArgs
ContentControlDeletedEventArgs
ContentControlEnteredEventArgs
ContentControlExitedEventArgs
ContentControlListItem
ContentControlListItemCollection
ContentControlOptions
ContentControlPlaceholderOptions
ContentControlSelectionChangedEventArgs
Critique
CritiqueAnnotation
CritiquePopupOptions
CustomProperty
CustomPropertyCollection
CustomXmlAddNodeOptions
CustomXmlAddSchemaOptions
CustomXmlAddValidationErrorOptions
CustomXmlAppendChildNodeOptions
CustomXmlInsertNodeBeforeOptions
CustomXmlInsertSubtreeBeforeOptions
CustomXmlNode
CustomXmlNodeCollection
CustomXmlPart
CustomXmlPartCollection
CustomXmlPartScopedCollection
CustomXmlPrefixMapping
CustomXmlPrefixMappingCollection
CustomXmlReplaceChildNodeOptions
CustomXmlSchema
CustomXmlSchemaCollection
CustomXmlValidationError
CustomXmlValidationErrorCollection
DatePickerContentControl
Document
DocumentCheckInOptions
DocumentCheckInWithVersionOptions
DocumentCheckSpellingOptions
DocumentCompareOptions
DocumentCountNumberedItemsOptions
DocumentCreated
DocumentEndReviewOptions
DocumentExportAsFixedFormat2Options
DocumentExportAsFixedFormat3Options
DocumentExportAsFixedFormatOptions
DocumentFollowHyperlinkOptions
DocumentLibraryVersion
DocumentLibraryVersionCollection
DocumentMergeOptions
DocumentPrintOutOptions
DocumentProperties
DocumentProtectOptions
DocumentRangeOptions
DocumentReplyWithChangesOptions
DocumentSendFaxOverInternetOptions
DocumentSendForReviewOptions
DropCap
DropDownListContentControl
Editor
EditorCollection
Field
FieldCollection
FillFormat
Font
FontNameCollection
Frame
FrameCollection
GetTextOptions
GlowFormat
GoToOptions
GroupContentControl
HeadingStyle
HeadingStyleCollection
HtmlDivision
HtmlDivisionCollection
Hyperlink
HyperlinkAddOptions
HyperlinkCollection
Index
IndexAddOptions
IndexCollection
IndexMarkAllEntriesOptions
InlinePicture
InlinePictureCollection
InsertFileOptions
InsertShapeOptions
LineFormat
LineNumbering
LinkFormat
List
ListCollection
ListFormat
ListFormatCountNumberedItemsOptions
ListItem
ListLevel
ListLevelCollection
ListTemplate
ListTemplateAddOptions
ListTemplateApplyOptions
ListTemplateCollection
ListTemplateGallery
ListTemplateGalleryCollection
NoteItem
NoteItemCollection
OleFormat
Page
PageCollection
PageSetup
Pane
PaneCollection
Paragraph
ParagraphAddedEventArgs
ParagraphChangedEventArgs
ParagraphCollection
ParagraphDeletedEventArgs
ParagraphFormat
PictureContentControl
Range
RangeCollection
RangeScopedCollection
ReadabilityStatistic
ReadabilityStatisticCollection
ReflectionFormat
RepeatingSectionContentControl
RepeatingSectionItem
RepeatingSectionItemCollection
RequestContext
Reviewer
ReviewerCollection
Revision
RevisionCollection
RevisionsFilter
SearchOptions
Section
SectionCollection
Selection
SelectionConvertToTableOptions
SelectionDeleteOptions
SelectionInsertDateTimeOptions
SelectionInsertFormulaOptions
SelectionInsertSymbolOptions
SelectionMoveLeftRightOptions
SelectionMoveOptions
SelectionMoveStartEndOptions
SelectionMoveUpDownOptions
SelectionNextOptions
SelectionPreviousOptions
SelectNodesOptions
SelectSingleNodeOptions
Setting
SettingCollection
Shading
ShadingUniversal
ShadowFormat
Shape
ShapeCollection
ShapeFill
ShapeGroup
ShapeTextWrap
Source
SourceCollection
Style
StyleCollection
Table
TableAutoFormatOptions
TableBorder
TableCell
TableCellCollection
TableCellCollectionSplitOptions
TableCellFormulaOptions
TableCollection
TableColumn
TableColumnCollection
TableConvertToTextOptions
TableOfAuthorities
TableOfAuthoritiesAddOptions
TableOfAuthoritiesCategory
TableOfAuthoritiesCategoryCollection
TableOfAuthoritiesCollection
TableOfAuthoritiesMarkCitationOptions
TableOfContents
TableOfContentsAddOptions
TableOfContentsCollection
TableOfContentsMarkEntryOptions
TableOfFigures
TableOfFiguresAddOptions
TableOfFiguresCollection
TableRow
TableRowCollection
TableSortOptions
TableStyle
TabStop
TabStopAddOptions
TabStopCollection
Template
TemplateCollection
TextColumn
TextColumnAddOptions
TextColumnCollection
TextFrame
ThreeDimensionalFormat
TrackedChange
TrackedChangeCollection
View
WebSettings
Window
WindowCloseOptions
WindowCollection
WindowPageScrollOptions
WindowScrollOptions
XmlMapping
XmlNode
XmlNodeCollection
XmlNodeSetValidationErrorOptions
XmlSetMappingOptions
Common APIs
Add-in only manifest reference
Requirement sets
Download PDF
Learn  API reference  Word 
Ask Learn
Word.Document class
Package:
word

The Document object is the top level object. A Document object contains one or more sections, content controls, and the body that contains the contents of the document.

Extends
OfficeExtension.ClientObject
Remarks

API set: WordApi 1.1

Used by
Word.RequestContext: document
Word.XmlNode: ownerDocument
Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-change-tracking.yaml

// Gets the current change tracking mode.
await Word.run(async (context) => {
  const document: Word.Document = context.document;
  document.load("changeTrackingMode");
  await context.sync();

  if (document.changeTrackingMode === Word.ChangeTrackingMode.trackMineOnly) {
    console.log("Only my changes are being tracked.");
  } else if (document.changeTrackingMode === Word.ChangeTrackingMode.trackAll) {
    console.log("Everyone's changes are being tracked.");
  } else {
    console.log("No changes are being tracked.");
  }
});

Properties
Expand table
activeTheme	

Gets the name of the active theme and formatting options.


activeThemeDisplayName	

Gets the display name of the active theme.


activeWindow	

Gets the active window for the document.


areFilePropertiesPasswordEncrypted	

Gets whether Word encrypts file properties for password-protected documents.


areGrammaticalErrorsShown	

Specifies whether grammatical errors are marked by a wavy green line in the document.


areMathDefaultsUsed	

Specifies whether to use the default math settings when creating new equations.


areNewerFeaturesDisabled	

Specifies whether to disable features introduced after a specified version.


areSpellingErrorsShown	

Specifies whether Microsoft Word underlines spelling errors in the document.


areStylesUpdatedOnOpen	

Specifies whether the styles in this document are updated to match the styles in the attached template each time the document is opened.


areTrueTypeFontsEmbedded	

Specifies whether Microsoft Word embeds TrueType fonts in the document when it's saved.


attachedTemplate	

Specifies a Template object that represents the template attached to the document.


autoHyphenation	

Specifies if automatic hyphenation is turned on for the document.


autoSaveOn	

Specifies if the edits in the document are automatically saved.


background	

Gets a Shape object that represents the background image for the document.


bibliography	

Returns a Bibliography object that represents the bibliography references contained within the document.


body	

Gets the Body object of the main document. The body is the text that excludes headers, footers, footnotes, textboxes, etc.


bookmarks	

Returns a BookmarkCollection object that represents all the bookmarks in the document.


builtInDocumentProperties	

Gets a DocumentProperties object that represents all the built-in document properties for the document.


changeTrackingMode	

Specifies the ChangeTracking mode.


characters	

Gets the RangeScopedCollection object that represents all the characters in the document.


coauthoring	

Gets a Coauthoring object for managing coauthoring in the document.


codeName	

Gets the code name for the document.


comments	

Gets a CommentCollection object that represents all the comments in the document.


compatibilityMode	

Gets the compatibility mode that Word uses when opening the document.


consecutiveHyphensLimit	

Specifies the maximum number of consecutive lines that can end with hyphens.


content	

Gets a Range object that represents the main document story.


contentControls	

Gets the collection of ContentControl objects in the document. This includes content controls in the body of the document, headers, footers, textboxes, etc.


context	

The request context associated with the object. This connects the add-in's process to the Office host application's process.


currentRsid	

Gets a random number that Word assigns to changes in the document.


customDocumentProperties	

Gets a DocumentProperties collection that represents all the custom document properties for the document.


customXmlParts	

Gets the custom XML parts in the document.


defaultTabStop	

Specifies the interval (in points) between the default tab stops in the document.


defaultTargetFrame	

Specifies the browser frame for displaying a webpage via hyperlink.


documentLibraryVersions	

Returns a DocumentLibraryVersionCollection object that represents the collection of versions of a shared document that has versioning enabled and that's stored in a document library on a server.


doNotEmbedSystemFonts	

Specifies whether Word should not embed common system fonts.


encryptionProvider	

Specifies the name of the algorithm encryption provider that Microsoft Word uses when encrypting documents.


farEastLineBreakLanguage	

Specifies the East Asian language used for line breaking.


farEastLineBreakLevel	

Specifies the line break control level.


fields	

Gets a FieldCollection object that represents all the fields in the document.


formattingIsNextLevelShown	

Specifies whether Word shows the next heading level when the previous is used.


formattingIsUserStyleNameShown	

Specifies whether to show user-defined styles.


frames	

Returns a FrameCollection object that represents all the frames in the document.


fullName	

Gets the name of a document, including the path.


grammaticalErrors	

Gets a RangeCollection object that represents the sentences that failed the grammar check in the document.


gridDistanceHorizontal	

Specifies the horizontal space between invisible gridlines that Microsoft Word uses when you draw, move, and resize AutoShapes or East Asian characters in the document.


gridDistanceVertical	

Specifies the vertical space between invisible gridlines that Microsoft Word uses when you draw, move, and resize AutoShapes or East Asian characters in the document.


gridIsOriginFromMargin	

Specifies whether the character grid starts from the upper-left corner of the page.


gridOriginHorizontal	

Specifies the horizontal origin point for the invisible grid.


gridOriginVertical	

Specifies the vertical origin point for the invisible grid.


gridSpaceBetweenHorizontalLines	

Specifies the interval for horizontal character gridlines in print layout view.


gridSpaceBetweenVerticalLines	

Specifies the interval for vertical character gridlines in print layout view.


hasPassword	

Gets whether a password is required to open the document.


hasVbProject	

Gets whether the document has an attached Microsoft Visual Basic for Applications project.


hyperlinks	

Returns a HyperlinkCollection object that represents all the hyperlinks in the document.


hyphenateCaps	

Specifies whether words in all capital letters can be hyphenated.


hyphenationZone	

Specifies the width of the hyphenation zone, in points.


indexes	

Returns an IndexCollection object that represents all the indexes in the document.


isAutoFormatOverrideOn	

Specifies whether automatic formatting options override formatting restrictions.


isChartDataPointTracked	

Specifies whether charts in the active document use cell-reference data-point tracking.


isCompatible	

Specifies whether the compatibility option specified by the type property is enabled.


isFinal	

Specifies whether the document is final.


isFontsSubsetSaved	

Specifies whether Microsoft Word saves a subset of the embedded TrueType fonts with the document.


isFormsDataPrinted	

Specifies whether Microsoft Word prints onto a preprinted form only the data entered in the corresponding online form.


isFormsDataSaved	

Specifies whether Microsoft Word saves the data entered in a form as a tab-delimited record for use in a database.


isGrammarChecked	

Specifies whether a grammar check has been run on the document.


isInAutoSave	

Gets whether the most recent firing of the Application.DocumentBeforeSave event was the result of an automatic save by the document or a manual save by the user.


isInFormsDesign	

Gets whether the document is in form design mode.


isKerningByAlgorithm	

Specifies whether Word kerns half-width Latin characters and punctuation marks.


isLinguisticDataEmbedded	

Specifies whether to embed speech and handwriting data.


isMasterDocument	

Gets whether this document is a master document.


isOptimizedForWord97	

Specifies whether Word optimizes the document for Word 97.


isPostScriptPrintedOverText	

Specifies whether PRINT field instructions (such as PostScript commands) in the document are to be printed on top of text and graphics when a PostScript printer is used.


isQuickStyleSetLocked	

Specifies whether users can change the Quick Style set.


isReadOnly	

Gets whether changes to the document cannot be saved to the original document.


isReadOnlyRecommended	

Specifies whether Microsoft Word displays a message box whenever a user opens the document, suggesting that it be opened as read-only.


isSnappedToGrid	

Specifies whether AutoShapes or East Asian characters are automatically aligned with an invisible grid.


isSnappedToShapes	

Specifies whether AutoShapes or East Asian characters align with invisible gridlines through other shapes.


isSpellingChecked	

Specifies whether spelling has been checked throughout the document.


isStyleEnforced	

Specifies whether formatting restrictions are enforced in a protected document.


isSubdocument	

Gets whether this document is a subdocument of a master document.


isThemeLocked	

Specifies whether users can change the document theme.


isUserControl	

Specifies whether the document was created or opened by the user.


isVbaSigned	

Gets whether the VBA project is digitally signed.


isWriteReserved	

Gets whether the document is protected with a write password.


justificationMode	

Specifies the character spacing adjustment.


kind	

Specifies the format type that Microsoft Word uses when automatically formatting the document.


languageDetected	

Specifies whether Microsoft Word has detected the language of the document text.


listParagraphs	

Gets a ParagraphCollection object that represents all the numbered paragraphs in the document.


lists	

Gets a ListCollection object that contains all the formatted lists in the document.


listTemplates	

Returns a ListTemplateCollection object that represents all the list templates in the document.


noLineBreakAfter	

Specifies the kinsoku characters after which Word will not break a line.


noLineBreakBefore	

Specifies the kinsoku characters before which Word will not break a line.


openEncoding	

Gets the encoding used to open the document.


originalDocumentTitle	

Gets the title of the original document after legal-blackline comparison.


pageSetup	

Returns a PageSetup object that's associated with the document.


paragraphs	

Gets a ParagraphCollection object that represents all the paragraphs in the document.


password	

Sets a password that must be supplied to open the document.


passwordEncryptionAlgorithm	

Gets the algorithm used for password encryption.


passwordEncryptionKeyLength	

Gets the key length used for password encryption.


passwordEncryptionProvider	

Gets the name of the password encryption provider.


path	

Gets the disk or the web path to the document (excludes the document name).


printRevisions	

Specifies whether revision marks are printed with the document.


properties	

Gets the properties of the document.


protectionType	

Gets the protection type for the document.


readabilityStatistics	

Gets a ReadabilityStatisticCollection object that represents the readability statistics for the document.


readingLayoutSizeX	

Specifies the width of pages in reading layout view when frozen.


readingLayoutSizeY	

Specifies the height of pages in reading layout view when frozen.


readingModeIsLayoutFrozen	

Specifies whether pages in reading layout view are frozen for handwritten markup.


removePersonalInformationOnSave	

Specifies whether Word removes user information upon saving.


revisedDocumentTitle	

Gets the title of the revised document after legal-blackline comparison.


revisions	

Gets the collection of revisions that represents the tracked changes in the document.


saved	

Indicates whether the changes in the document have been saved. A value of true indicates that the document hasn't changed since it was saved.


saveEncoding	

Specifies the encoding used when saving the document.


saveFormat	

Gets the file format of the document.


sections	

Gets the collection of Section objects in the document.


selection	

Returns a Selection object that represents the current selection in the document.


sentences	

Gets the RangeScopedCollection object that represents all the sentences in the document.


settings	

Gets the add-in's settings in the document.


spellingErrors	

Gets a RangeCollection object that represents the words identified as spelling errors in the document.


storyRanges	

Gets a RangeCollection object that represents all the stories in the document.


styles	

Gets a StyleCollection for the document.


tableOfAuthoritiesCategories	

Returns a TableOfAuthoritiesCategoryCollection object that represents the available table of authorities categories in the document.


tables	

Gets a TableCollection object that represents all the tables in the document.


tablesOfAuthorities	

Returns a TableOfAuthoritiesCollection object that represents all the tables of authorities in the document.


tablesOfContents	

Returns a TableOfContentsCollection object that represents all the tables of contents in the document.


tablesOfFigures	

Returns a TableOfFiguresCollection object that represents all the tables of figures in the document.


textEncoding	

Specifies the encoding for saving as encoded text.


textLineEnding	

Specifies how Word marks line and paragraph breaks in text files.


trackedChangesAreDateAndTimeRemoved	

Specifies whether to remove or store date and time metadata for tracked changes.


trackFormatting	

Specifies whether to track formatting changes when change tracking is on.


trackMoves	

Specifies whether to mark moved text when Track Changes is on.


trackRevisions	

Specifies whether changes are tracked in the document.


type	

Gets the document type (template or document).


webSettings	

Gets the WebSettings object for webpage-related attributes.


windows	

Gets the collection of Word.Window objects for the document.


words	

Gets the RangeScopedCollection object that represents each word in the document.


writePassword	

Sets a password for saving changes to the document.


xmlAreAdvancedErrorsShown	

Specifies whether error messages are generated from built-in Word messages or MSXML (Microsoft XML).


xmlIsXsltUsedWhenSaving	

Specifies whether to save a document through an Extensible Stylesheet Language Transformation (XSLT).


xmlSaveThroughXslt	

Specifies the path and file name for the XSLT to apply when saving a document.

Methods
Expand table
acceptAllRevisions()	

Accepts all tracked changes in the document.


acceptAllRevisionsShown()	

Accepts all revisions in the document that are displayed on the screen.


activate()	

Activates the document so that it becomes the active document.


addStyle(name, type)	

Adds a style into the document by name and type.


addStyle(name, type)	

Adds a style into the document by name and type.


addToFavorites()	

Creates a shortcut to the document or hyperlink and adds it to the Favorites folder.


applyQuickStyleSet(style)	

Applies the specified Quick Style set to the document.


applyQuickStyleSet(style)	

Applies the specified Quick Style set to the document.


applyTheme(name)	

Applies the specified theme to this document.


autoFormat()	

Automatically formats the document.


canCheckin()	

Returns true if Microsoft Word can check in the document to a server.


checkConsistencyJapanese()	

Searches all text in a Japanese language document and displays instances where character usage is inconsistent for the same words.


checkGrammar()	

Begins a spelling and grammar check for the document.


checkIn(options)	

Checks in the document from the local computer to a server and sets the local document to read-only so that it cannot be edited locally.


checkInWithVersion(options)	

Saves the document to a server from a local computer, and sets the local document to read-only so that it cannot be edited locally.


checkSpelling(options)	

Begins a spelling check for the document.


close(closeBehavior)	

Closes the current document.

Note: This API isn't supported in Word on the web.


close(closeBehavior)	

Closes the current document.

Note: This API isn't supported in Word on the web.


closePrintPreview()	

Switches the document from print preview to the previous view.


compare(filePath, documentCompareOptions)	

Displays revision marks that indicate where the specified document differs from another document.


compareFromBase64(base64File, documentCompareOptions)	

Displays revision marks that indicate where the specified document differs from another document.


computeStatistics(statistic, includeFootnotesAndEndnotes)	

Returns a statistic based on the contents of the document.


computeStatistics(statistic, includeFootnotesAndEndnotes)	

Returns a statistic based on the contents of the document.


convert()	

Converts the file to the newest format and enables all features.


convertAutoHyphens()	

Converts automatic hyphens to manual hyphens.


convertNumbersToText(numberType)	

Changes the list numbers and LISTNUM fields in the document to text.


convertNumbersToText(numberType)	

Changes the list numbers and LISTNUM fields in the document to text.


convertVietnameseDocument(codePageOrigin)	

Reconverts a Vietnamese document to Unicode using a code page other than the default.


copyStylesFromTemplate(StyleTemplate)	

Copies styles from the specified template to the document.


countNumberedItems(options)	

Returns the number of bulleted or numbered items and LISTNUM fields in the document.


deleteAllComments()	

Deletes all comments from the document.


deleteAllCommentsShown()	

Deletes all revisions in the document that are displayed on the screen.


deleteAllInkAnnotations()	

Deletes all handwritten ink annotations in the document.


deleteBookmark(name)	

Deletes a bookmark, if it exists, from the document.


detectLanguage()	

Analyzes the document text to determine the language.


endReview(options)	

Terminates a review of the file that has been sent for review.


exportAsFixedFormat(outputFileName, exportFormat, options)	

Saves the document in PDF or XPS format.


exportAsFixedFormat(outputFileName, exportFormat, options)	

Saves the document in PDF or XPS format.


exportAsFixedFormat2(outputFileName, exportFormat, options)	

Saves the document in PDF or XPS format.


exportAsFixedFormat2(outputFileName, exportFormat, options)	

Saves the document in PDF or XPS format.


exportAsFixedFormat3(outputFileName, exportFormat, options)	

Saves the document in PDF or XPS format with improved tagging.


exportAsFixedFormat3(outputFileName, exportFormat, options)	

Saves the document in PDF or XPS format with improved tagging.


fitToPages()	

Decreases the font size of text just enough so that the document page count drops by one.


followHyperlink(options)	

Displays a cached document, if it has already been downloaded. Otherwise, this method resolves the hyperlink, downloads the target document, and displays the document in the appropriate application.


freezeLayout()	

Fixes the layout of the document in Web view.


getAnnotationById(id)	

Gets the annotation by ID. Throws an ItemNotFound error if annotation isn't found.


getBookmarkRange(name)	

Gets a bookmark's range. Throws an ItemNotFound error if the bookmark doesn't exist.


getBookmarkRangeOrNullObject(name)	

Gets a bookmark's range. If the bookmark doesn't exist, then this method will return an object with its isNullObject property set to true. For further information, see *OrNullObject methods and properties.


getContentControls(options)	

Gets the currently supported content controls in the document.


getCrossReferenceItems(referenceType)	

Returns an array of items that can be cross-referenced based on the specified cross-reference type.


getCrossReferenceItems(referenceType)	

Returns an array of items that can be cross-referenced based on the specified cross-reference type.


getEndnoteBody()	

Gets the document's endnotes in a single body.


getFootnoteBody()	

Gets the document's footnotes in a single body.


getParagraphByUniqueLocalId(id)	

Gets the paragraph by its unique local ID. Throws an ItemNotFound error if the collection is empty.


getRange(options)	

Returns a Range object by using the specified starting and ending character positions.


getSelection()	

Gets the current selection of the document. Multiple selections aren't supported.


getStyles()	

Gets a StyleCollection object that represents the whole style set of the document.


goTo(options)	

Returns a Range object that represents the start position of the specified item, such as a page, bookmark, or field.


importStylesFromJson(stylesJson, importedStylesConflictBehavior)	

Import styles from a JSON-formatted string.


importStylesFromJson(stylesJson, importedStylesConflictBehavior)	

Import styles from a JSON-formatted string.


insertFileFromBase64(base64File, insertLocation, insertFileOptions)	

Inserts a document into the target document at a specific location with additional properties. Headers, footers, watermarks, and other section properties are copied by default.


load(options)	

Queues up a command to load the specified properties of the object. You must call context.sync() before reading the properties.


load(propertyNames)	

Queues up a command to load the specified properties of the object. You must call context.sync() before reading the properties.


load(propertyNamesAndPaths)	

Queues up a command to load the specified properties of the object. You must call context.sync() before reading the properties.


lockServerFile()	

Locks the file on the server preventing anyone else from editing it.


makeCompatibilityDefault()	

Sets the compatibility options.


manualHyphenation()	

Initiates manual hyphenation of a document, one line at a time.


merge(fileName, options)	

Merges the changes marked with revision marks from one document to another.


post()	

Posts the document to a public folder in Microsoft Exchange.


presentIt()	

Opens PowerPoint with the Word document loaded.


printOut(options)	

Prints all or part of the document.


printPreview()	

Switches the view to print preview.


protect(type, options)	

Protects the document from unauthorized changes.


protect(type, options)	

Protects the document from unauthorized changes.


redo(times)	

Redoes the last action that was undone (reverses the undo method).


rejectAllRevisions()	

Rejects all tracked changes in the document.


rejectAllRevisionsShown()	

Rejects all revisions in the document that are displayed on the screen.


reload()	

Reloads a cached document by resolving the hyperlink to the document and downloading it.


reloadAs(encoding)	

Reloads the document based on an HTML document, using the document encoding.


reloadAs(encoding)	

Reloads the document based on an HTML document, using the document encoding.


removeDocumentInformation(removeDocInfoType)	

Removes sensitive information, properties, comments, and other metadata from the document.


removeDocumentInformation(removeDocInfoType)	

Removes sensitive information, properties, comments, and other metadata from the document.


removeLockedStyles()	

Purges the document of locked styles when formatting restrictions have been applied in the document.


removeNumbers(numberType)	

Removes numbers or bullets from the document.


removeNumbers(numberType)	

Removes numbers or bullets from the document.


removeTheme()	

Removes the active theme from the current document.


repaginate()	

Repaginates the entire document.


replyWithChanges(options)	

Sends an email message to the author of the document that has been sent out for review, notifying them that a reviewer has completed review of the document.


resetFormFields()	

Clears all form fields in the document, preparing the form to be filled in again.


returnToLastReadPosition()	

Returns the document to the last saved reading position.


runAutoMacro(autoMacro)	

Runs an auto macro that's stored in the document. If the specified auto macro doesn't exist, nothing happens.


runAutoMacro(autoMacro)	

Runs an auto macro that's stored in the document. If the specified auto macro doesn't exist, nothing happens.


save(saveBehavior, fileName)	

Saves the document.


save(saveBehavior, fileName)	

Saves the document.


saveAsQuickStyleSet(fileName)	

Saves the group of quick styles currently in use.


search(searchText, searchOptions)	

Performs a search with the specified search options on the scope of the whole document. The search results are a collection of Range objects.


select()	

Selects the contents of the document.


selectContentControlsByTag(tag)	

Returns all content controls with the specified tag.


selectContentControlsByTitle(title)	

Returns a ContentControlCollection object that represents all the content controls in the document with the specified title.


selectLinkedControls(node)	

Returns a ContentControlCollection object that represents all content controls in the document that are linked to the specific custom XML node.


selectNodes(xPath, options)	

Returns an XmlNodeCollection object that represents all the nodes that match the XPath parameter in the order in which they appear in the document.


selectSingleNode(xPath, options)	

Returns an XmlNode object that represents the first node that matches the XPath parameter in the document.


selectUnlinkedControls(stream)	

Returns a ContentControlCollection object that represents all content controls in the document that are not linked to an XML node.


sendFax(address, subject)	

Sends the document as a fax, without any user interaction.


sendFaxOverInternet(options)	

Sends the document to a fax service provider, who faxes the document to one or more specified recipients.


sendForReview(options)	

Sends the document in an email message for review by the specified recipients.


sendMail()	

Opens a message window for sending the document through Microsoft Exchange.


set(properties, options)	

Sets multiple properties of an object at the same time. You can pass either a plain object with the appropriate properties, or another API object of the same type.


set(properties)	

Sets multiple properties on the object at the same time, based on an existing loaded object.


setDefaultTableStyle(style, setInTemplate)	

Specifies the table style to use for newly created tables in the document.


setPasswordEncryptionOptions(passwordEncryptionProvider, passwordEncryptionAlgorithm, passwordEncryptionKeyLength, passwordEncryptFileProperties)	

Sets the options Microsoft Word uses for encrypting documents with passwords.


toggleFormsDesign()	

Switches form design mode on or off.


toJSON()	

Overrides the JavaScript toJSON() method in order to provide more useful output when an API object is passed to JSON.stringify(). (JSON.stringify, in turn, calls the toJSON method of the object that's passed to it.) Whereas the original Word.Document object is an API object, the toJSON method returns a plain JavaScript object (typed as Word.Interfaces.DocumentData) that contains shallow copies of any loaded child properties from the original object.


track()	

Track the object for automatic adjustment based on surrounding changes in the document. This call is a shorthand for context.trackedObjects.add(thisObject). If you're using this object across .sync calls and outside the sequential execution of a ".run" batch, and get an "InvalidObjectPath" error when setting a property or invoking a method on the object, you need to add the object to the tracked object collection when the object was first created. If this object is part of a collection, you should also track the parent collection.


transformDocument(path, dataOnly)	

Applies the specified Extensible Stylesheet Language Transformation (XSLT) file to this document and replaces the document with the results.


undo(times)	

Undoes the last action or a sequence of actions, which are displayed in the Undo list.


undoClear()	

Clears the list of actions that can be undone in the document.


unprotect(password)	

Removes protection from the document.


untrack()	

Release the memory associated with this object, if it has previously been tracked. This call is shorthand for context.trackedObjects.remove(thisObject). Having many tracked objects slows down the host application, so please remember to free any objects you add, once you're done using them. You'll need to call context.sync() before the memory release takes effect.


updateStyles()	

Copies all styles from the attached template into the document, overwriting any existing styles in the document that have the same name.


viewCode()	

Displays the code window for the selected Microsoft ActiveX control in the document.


viewPropertyBrowser()	

Displays the property window for the selected Microsoft ActiveX control in the document.


webPagePreview()	

Displays a preview of the current document as it would look if saved as a webpage.

Events
Expand table
onAnnotationClicked	

Occurs when the user clicks an annotation (or selects it using Alt+Down).


onAnnotationHovered	

Occurs when the user hovers the cursor over an annotation.


onAnnotationInserted	

Occurs when the user adds one or more annotations.


onAnnotationPopupAction	

Occurs when the user performs an action in an annotation pop-up menu.


onAnnotationRemoved	

Occurs when the user deletes one or more annotations.


onContentControlAdded	

Occurs when a content control is added. Run context.sync() in the handler to get the new content control's properties.


onParagraphAdded	

Occurs when the user adds new paragraphs.


onParagraphChanged	

Occurs when the user changes paragraphs.


onParagraphDeleted	

Occurs when the user deletes paragraphs.

Property Details
activeTheme

Gets the name of the active theme and formatting options.

TypeScript
Copy
readonly activeTheme: string;
Property Value

string

Remarks

API set: WordApiDesktop 1.4

activeThemeDisplayName

Gets the display name of the active theme.

TypeScript
Copy
readonly activeThemeDisplayName: string;
Property Value

string

Remarks

API set: WordApiDesktop 1.4

activeWindow

Gets the active window for the document.

TypeScript
Copy
readonly activeWindow: Word.Window;
Property Value
Word.Window
Remarks

API set: WordApiDesktop 1.2

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/35-ranges/get-pages.yaml

await Word.run(async (context) => {
  // Gets the first paragraph of each page.
  console.log("Getting first paragraph of each page...");

  // Get the active window.
  const activeWindow: Word.Window = context.document.activeWindow;
  activeWindow.load();

  // Get the active pane.
  const activePane: Word.Pane = activeWindow.activePane;
  activePane.load();

  // Get all pages.
  const pages: Word.PageCollection = activePane.pages;
  pages.load();

  await context.sync();

  // Get page index and paragraphs of each page.
  const pagesIndexes = [];
  const pagesNumberOfParagraphs = [];
  const pagesFirstParagraphText = [];
  for (let i = 0; i < pages.items.length; i++) {
    const page = pages.items[i];
    page.load("index");
    pagesIndexes.push(page);

    const paragraphs = page.getRange().paragraphs;
    paragraphs.load("items/length");
    pagesNumberOfParagraphs.push(paragraphs);

    const firstParagraph = paragraphs.getFirst();
    firstParagraph.load("text");
    pagesFirstParagraphText.push(firstParagraph);
  }

  await context.sync();

  for (let i = 0; i < pagesIndexes.length; i++) {
    console.log(`Page index: ${pagesIndexes[i].index}`);
    console.log(`Number of paragraphs: ${pagesNumberOfParagraphs[i].items.length}`);
    console.log("First paragraph's text:", pagesFirstParagraphText[i].text);
  }
});

areFilePropertiesPasswordEncrypted

Gets whether Word encrypts file properties for password-protected documents.

TypeScript
Copy
readonly areFilePropertiesPasswordEncrypted: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

areGrammaticalErrorsShown

Specifies whether grammatical errors are marked by a wavy green line in the document.

TypeScript
Copy
areGrammaticalErrorsShown: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

areMathDefaultsUsed

Specifies whether to use the default math settings when creating new equations.

TypeScript
Copy
areMathDefaultsUsed: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

areNewerFeaturesDisabled

Specifies whether to disable features introduced after a specified version.

TypeScript
Copy
areNewerFeaturesDisabled: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

areSpellingErrorsShown

Specifies whether Microsoft Word underlines spelling errors in the document.

TypeScript
Copy
areSpellingErrorsShown: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

areStylesUpdatedOnOpen

Specifies whether the styles in this document are updated to match the styles in the attached template each time the document is opened.

TypeScript
Copy
areStylesUpdatedOnOpen: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

areTrueTypeFontsEmbedded

Specifies whether Microsoft Word embeds TrueType fonts in the document when it's saved.

TypeScript
Copy
areTrueTypeFontsEmbedded: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

attachedTemplate

Specifies a Template object that represents the template attached to the document.

TypeScript
Copy
attachedTemplate: Word.Template;
Property Value
Word.Template
Remarks

API set: WordApiDesktop 1.3

autoHyphenation

Specifies if automatic hyphenation is turned on for the document.

TypeScript
Copy
autoHyphenation: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.3

autoSaveOn

Specifies if the edits in the document are automatically saved.

TypeScript
Copy
autoSaveOn: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.3

background

Gets a Shape object that represents the background image for the document.

TypeScript
Copy
readonly background: Word.Shape;
Property Value
Word.Shape
Remarks

API set: WordApiDesktop 1.4

bibliography

Returns a Bibliography object that represents the bibliography references contained within the document.

TypeScript
Copy
readonly bibliography: Word.Bibliography;
Property Value
Word.Bibliography
Remarks

API set: WordApiDesktop 1.3

body

Gets the Body object of the main document. The body is the text that excludes headers, footers, footnotes, textboxes, etc.

TypeScript
Copy
readonly body: Word.Body;
Property Value
Word.Body
Remarks

API set: WordApi 1.1

bookmarks

Returns a BookmarkCollection object that represents all the bookmarks in the document.

TypeScript
Copy
readonly bookmarks: Word.BookmarkCollection;
Property Value
Word.BookmarkCollection
Remarks

API set: WordApiDesktop 1.4

builtInDocumentProperties

Gets a DocumentProperties object that represents all the built-in document properties for the document.

TypeScript
Copy
readonly builtInDocumentProperties: Word.DocumentProperties;
Property Value
Word.DocumentProperties
Remarks

API set: WordApiDesktop 1.4

changeTrackingMode

Specifies the ChangeTracking mode.

TypeScript
Copy
changeTrackingMode: Word.ChangeTrackingMode | "Off" | "TrackAll" | "TrackMineOnly";
Property Value

Word.ChangeTrackingMode | "Off" | "TrackAll" | "TrackMineOnly"

Remarks

API set: WordApi 1.4

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-change-tracking.yaml

// Gets the current change tracking mode.
await Word.run(async (context) => {
  const document: Word.Document = context.document;
  document.load("changeTrackingMode");
  await context.sync();

  if (document.changeTrackingMode === Word.ChangeTrackingMode.trackMineOnly) {
    console.log("Only my changes are being tracked.");
  } else if (document.changeTrackingMode === Word.ChangeTrackingMode.trackAll) {
    console.log("Everyone's changes are being tracked.");
  } else {
    console.log("No changes are being tracked.");
  }
});

characters

Gets the RangeScopedCollection object that represents all the characters in the document.

TypeScript
Copy
readonly characters: Word.RangeScopedCollection;
Property Value
Word.RangeScopedCollection
Remarks

API set: WordApiDesktop 1.4

coauthoring

Gets a Coauthoring object for managing coauthoring in the document.

TypeScript
Copy
readonly coauthoring: Word.Coauthoring;
Property Value
Word.Coauthoring
Remarks

API set: WordApiDesktop 1.4

codeName

Gets the code name for the document.

TypeScript
Copy
readonly codeName: string;
Property Value

string

Remarks

API set: WordApiDesktop 1.4

comments

Gets a CommentCollection object that represents all the comments in the document.

TypeScript
Copy
readonly comments: Word.CommentCollection;
Property Value
Word.CommentCollection
Remarks

API set: WordApiDesktop 1.4

compatibilityMode

Gets the compatibility mode that Word uses when opening the document.

TypeScript
Copy
readonly compatibilityMode: Word.CompatibilityMode | "Word2003" | "Word2007" | "Word2010" | "Word2013" | "Current";
Property Value

Word.CompatibilityMode | "Word2003" | "Word2007" | "Word2010" | "Word2013" | "Current"

Remarks

API set: WordApiDesktop 1.4

consecutiveHyphensLimit

Specifies the maximum number of consecutive lines that can end with hyphens.

TypeScript
Copy
consecutiveHyphensLimit: number;
Property Value

number

Remarks

API set: WordApiDesktop 1.3

content

Gets a Range object that represents the main document story.

TypeScript
Copy
readonly content: Word.Range;
Property Value
Word.Range
Remarks

API set: WordApiDesktop 1.4

contentControls

Gets the collection of ContentControl objects in the document. This includes content controls in the body of the document, headers, footers, textboxes, etc.

TypeScript
Copy
readonly contentControls: Word.ContentControlCollection;
Property Value
Word.ContentControlCollection
Remarks

API set: WordApi 1.1

context

The request context associated with the object. This connects the add-in's process to the Office host application's process.

TypeScript
Copy
context: RequestContext;
Property Value
Word.RequestContext
currentRsid

Gets a random number that Word assigns to changes in the document.

TypeScript
Copy
readonly currentRsid: number;
Property Value

number

Remarks

API set: WordApiDesktop 1.4

customDocumentProperties

Gets a DocumentProperties collection that represents all the custom document properties for the document.

TypeScript
Copy
readonly customDocumentProperties: Word.DocumentProperties;
Property Value
Word.DocumentProperties
Remarks

API set: WordApiDesktop 1.4

customXmlParts

Gets the custom XML parts in the document.

TypeScript
Copy
readonly customXmlParts: Word.CustomXmlPartCollection;
Property Value
Word.CustomXmlPartCollection
Remarks

API set: WordApi 1.4

defaultTabStop

Specifies the interval (in points) between the default tab stops in the document.

TypeScript
Copy
defaultTabStop: number;
Property Value

number

Remarks

API set: WordApiDesktop 1.4

defaultTargetFrame

Specifies the browser frame for displaying a webpage via hyperlink.

TypeScript
Copy
defaultTargetFrame: string;
Property Value

string

Remarks

API set: WordApiDesktop 1.4

documentLibraryVersions

Returns a DocumentLibraryVersionCollection object that represents the collection of versions of a shared document that has versioning enabled and that's stored in a document library on a server.

TypeScript
Copy
readonly documentLibraryVersions: Word.DocumentLibraryVersionCollection;
Property Value
Word.DocumentLibraryVersionCollection
Remarks

API set: WordApiDesktop 1.3

doNotEmbedSystemFonts

Specifies whether Word should not embed common system fonts.

TypeScript
Copy
doNotEmbedSystemFonts: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

encryptionProvider

Specifies the name of the algorithm encryption provider that Microsoft Word uses when encrypting documents.

TypeScript
Copy
encryptionProvider: string;
Property Value

string

Remarks

API set: WordApiDesktop 1.4

farEastLineBreakLanguage

Specifies the East Asian language used for line breaking.

TypeScript
Copy
farEastLineBreakLanguage: Word.FarEastLineBreakLanguageId | "TraditionalChinese" | "Japanese" | "Korean" | "SimplifiedChinese";
Property Value

Word.FarEastLineBreakLanguageId | "TraditionalChinese" | "Japanese" | "Korean" | "SimplifiedChinese"

Remarks

API set: WordApiDesktop 1.4

farEastLineBreakLevel

Specifies the line break control level.

TypeScript
Copy
farEastLineBreakLevel: Word.FarEastLineBreakLevel | "Normal" | "Strict" | "Custom";
Property Value

Word.FarEastLineBreakLevel | "Normal" | "Strict" | "Custom"

Remarks

API set: WordApiDesktop 1.4

fields

Gets a FieldCollection object that represents all the fields in the document.

TypeScript
Copy
readonly fields: Word.FieldCollection;
Property Value
Word.FieldCollection
Remarks

API set: WordApiDesktop 1.4

formattingIsNextLevelShown

Specifies whether Word shows the next heading level when the previous is used.

TypeScript
Copy
formattingIsNextLevelShown: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

formattingIsUserStyleNameShown

Specifies whether to show user-defined styles.

TypeScript
Copy
formattingIsUserStyleNameShown: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

frames

Returns a FrameCollection object that represents all the frames in the document.

TypeScript
Copy
readonly frames: Word.FrameCollection;
Property Value
Word.FrameCollection
Remarks

API set: WordApiDesktop 1.3

fullName

Gets the name of a document, including the path.

TypeScript
Copy
readonly fullName: string;
Property Value

string

Remarks

API set: WordApiDesktop 1.4

grammaticalErrors

Gets a RangeCollection object that represents the sentences that failed the grammar check in the document.

TypeScript
Copy
readonly grammaticalErrors: Word.RangeCollection;
Property Value
Word.RangeCollection
Remarks

API set: WordApiDesktop 1.4

gridDistanceHorizontal

Specifies the horizontal space between invisible gridlines that Microsoft Word uses when you draw, move, and resize AutoShapes or East Asian characters in the document.

TypeScript
Copy
gridDistanceHorizontal: number;
Property Value

number

Remarks

API set: WordApiDesktop 1.4

gridDistanceVertical

Specifies the vertical space between invisible gridlines that Microsoft Word uses when you draw, move, and resize AutoShapes or East Asian characters in the document.

TypeScript
Copy
gridDistanceVertical: number;
Property Value

number

Remarks

API set: WordApiDesktop 1.4

gridIsOriginFromMargin

Specifies whether the character grid starts from the upper-left corner of the page.

TypeScript
Copy
gridIsOriginFromMargin: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

gridOriginHorizontal

Specifies the horizontal origin point for the invisible grid.

TypeScript
Copy
gridOriginHorizontal: number;
Property Value

number

Remarks

API set: WordApiDesktop 1.4

gridOriginVertical

Specifies the vertical origin point for the invisible grid.

TypeScript
Copy
gridOriginVertical: number;
Property Value

number

Remarks

API set: WordApiDesktop 1.4

gridSpaceBetweenHorizontalLines

Specifies the interval for horizontal character gridlines in print layout view.

TypeScript
Copy
gridSpaceBetweenHorizontalLines: number;
Property Value

number

Remarks

API set: WordApiDesktop 1.4

gridSpaceBetweenVerticalLines

Specifies the interval for vertical character gridlines in print layout view.

TypeScript
Copy
gridSpaceBetweenVerticalLines: number;
Property Value

number

Remarks

API set: WordApiDesktop 1.4

hasPassword

Gets whether a password is required to open the document.

TypeScript
Copy
readonly hasPassword: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

hasVbProject

Gets whether the document has an attached Microsoft Visual Basic for Applications project.

TypeScript
Copy
readonly hasVbProject: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

hyperlinks

Returns a HyperlinkCollection object that represents all the hyperlinks in the document.

TypeScript
Copy
readonly hyperlinks: Word.HyperlinkCollection;
Property Value
Word.HyperlinkCollection
Remarks

API set: WordApiDesktop 1.3

hyphenateCaps

Specifies whether words in all capital letters can be hyphenated.

TypeScript
Copy
hyphenateCaps: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.3

hyphenationZone

Specifies the width of the hyphenation zone, in points.

TypeScript
Copy
hyphenationZone: number;
Property Value

number

Remarks

API set: WordApiDesktop 1.4

indexes

Returns an IndexCollection object that represents all the indexes in the document.

TypeScript
Copy
readonly indexes: Word.IndexCollection;
Property Value
Word.IndexCollection
Remarks

API set: WordApiDesktop 1.4

isAutoFormatOverrideOn

Specifies whether automatic formatting options override formatting restrictions.

TypeScript
Copy
isAutoFormatOverrideOn: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isChartDataPointTracked

Specifies whether charts in the active document use cell-reference data-point tracking.

TypeScript
Copy
isChartDataPointTracked: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isCompatible

Specifies whether the compatibility option specified by the type property is enabled.

TypeScript
Copy
isCompatible: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isFinal

Specifies whether the document is final.

TypeScript
Copy
isFinal: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isFontsSubsetSaved

Specifies whether Microsoft Word saves a subset of the embedded TrueType fonts with the document.

TypeScript
Copy
isFontsSubsetSaved: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isFormsDataPrinted

Specifies whether Microsoft Word prints onto a preprinted form only the data entered in the corresponding online form.

TypeScript
Copy
isFormsDataPrinted: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isFormsDataSaved

Specifies whether Microsoft Word saves the data entered in a form as a tab-delimited record for use in a database.

TypeScript
Copy
isFormsDataSaved: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isGrammarChecked

Specifies whether a grammar check has been run on the document.

TypeScript
Copy
isGrammarChecked: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isInAutoSave

Gets whether the most recent firing of the Application.DocumentBeforeSave event was the result of an automatic save by the document or a manual save by the user.

TypeScript
Copy
readonly isInAutoSave: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isInFormsDesign

Gets whether the document is in form design mode.

TypeScript
Copy
readonly isInFormsDesign: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isKerningByAlgorithm

Specifies whether Word kerns half-width Latin characters and punctuation marks.

TypeScript
Copy
isKerningByAlgorithm: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isLinguisticDataEmbedded

Specifies whether to embed speech and handwriting data.

TypeScript
Copy
isLinguisticDataEmbedded: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isMasterDocument

Gets whether this document is a master document.

TypeScript
Copy
readonly isMasterDocument: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isOptimizedForWord97

Specifies whether Word optimizes the document for Word 97.

TypeScript
Copy
isOptimizedForWord97: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isPostScriptPrintedOverText

Specifies whether PRINT field instructions (such as PostScript commands) in the document are to be printed on top of text and graphics when a PostScript printer is used.

TypeScript
Copy
isPostScriptPrintedOverText: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isQuickStyleSetLocked

Specifies whether users can change the Quick Style set.

TypeScript
Copy
isQuickStyleSetLocked: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isReadOnly

Gets whether changes to the document cannot be saved to the original document.

TypeScript
Copy
readonly isReadOnly: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isReadOnlyRecommended

Specifies whether Microsoft Word displays a message box whenever a user opens the document, suggesting that it be opened as read-only.

TypeScript
Copy
isReadOnlyRecommended: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isSnappedToGrid

Specifies whether AutoShapes or East Asian characters are automatically aligned with an invisible grid.

TypeScript
Copy
isSnappedToGrid: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isSnappedToShapes

Specifies whether AutoShapes or East Asian characters align with invisible gridlines through other shapes.

TypeScript
Copy
isSnappedToShapes: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isSpellingChecked

Specifies whether spelling has been checked throughout the document.

TypeScript
Copy
isSpellingChecked: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isStyleEnforced

Specifies whether formatting restrictions are enforced in a protected document.

TypeScript
Copy
isStyleEnforced: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isSubdocument

Gets whether this document is a subdocument of a master document.

TypeScript
Copy
readonly isSubdocument: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isThemeLocked

Specifies whether users can change the document theme.

TypeScript
Copy
isThemeLocked: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isUserControl

Specifies whether the document was created or opened by the user.

TypeScript
Copy
isUserControl: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isVbaSigned

Gets whether the VBA project is digitally signed.

TypeScript
Copy
readonly isVbaSigned: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

isWriteReserved

Gets whether the document is protected with a write password.

TypeScript
Copy
readonly isWriteReserved: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

justificationMode

Specifies the character spacing adjustment.

TypeScript
Copy
justificationMode: Word.JustificationMode | "Expand" | "Compress" | "CompressKana";
Property Value

Word.JustificationMode | "Expand" | "Compress" | "CompressKana"

Remarks

API set: WordApiDesktop 1.4

kind

Specifies the format type that Microsoft Word uses when automatically formatting the document.

TypeScript
Copy
kind: Word.DocumentKind | "NotSpecified" | "Letter" | "Email";
Property Value

Word.DocumentKind | "NotSpecified" | "Letter" | "Email"

Remarks

API set: WordApiDesktop 1.4

languageDetected

Specifies whether Microsoft Word has detected the language of the document text.

TypeScript
Copy
languageDetected: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.3

listParagraphs

Gets a ParagraphCollection object that represents all the numbered paragraphs in the document.

TypeScript
Copy
readonly listParagraphs: Word.ParagraphCollection;
Property Value
Word.ParagraphCollection
Remarks

API set: WordApiDesktop 1.4

lists

Gets a ListCollection object that contains all the formatted lists in the document.

TypeScript
Copy
readonly lists: Word.ListCollection;
Property Value
Word.ListCollection
Remarks

API set: WordApiDesktop 1.4

listTemplates

Returns a ListTemplateCollection object that represents all the list templates in the document.

TypeScript
Copy
readonly listTemplates: Word.ListTemplateCollection;
Property Value
Word.ListTemplateCollection
Remarks

API set: WordApiDesktop 1.4

noLineBreakAfter

Specifies the kinsoku characters after which Word will not break a line.

TypeScript
Copy
noLineBreakAfter: string;
Property Value

string

Remarks

API set: WordApiDesktop 1.4

noLineBreakBefore

Specifies the kinsoku characters before which Word will not break a line.

TypeScript
Copy
noLineBreakBefore: string;
Property Value

string

Remarks

API set: WordApiDesktop 1.4

openEncoding

Gets the encoding used to open the document.

TypeScript
Copy
readonly openEncoding: Word.DocumentEncoding | "Thai" | "JapaneseShiftJis" | "SimplifiedChineseGbk" | "Korean" | "TraditionalChineseBig5" | "UnicodeLittleEndian" | "UnicodeBigEndian" | "CentralEuropean" | "Cyrillic" | "Western" | "Greek" | "Turkish" | "Hebrew" | "Arabic" | "Baltic" | "Vietnamese" | "AutoDetect" | "JapaneseAutoDetect" | "SimplifiedChineseAutoDetect" | "KoreanAutoDetect" | "TraditionalChineseAutoDetect" | "CyrillicAutoDetect" | "GreekAutoDetect" | "ArabicAutoDetect" | "Iso88591Latin1" | "Iso88592CentralEurope" | "Iso88593Latin3" | "Iso88594Baltic" | "Iso88595Cyrillic" | "Iso88596Arabic" | "Iso88597Greek" | "Iso88598Hebrew" | "Iso88599Turkish" | "Iso885915Latin9" | "Iso88598HebrewLogical" | "Iso2022JpNoHalfwidthKatakana" | "Iso2022JpJisX02021984" | "Iso2022JpJisX02011989" | "Iso2022Kr" | "Iso2022CnTraditionalChinese" | "Iso2022CnSimplifiedChinese" | "MacRoman" | "MacJapanese" | "MacTraditionalChineseBig5" | "MacKorean" | "MacArabic" | "MacHebrew" | "MacGreek1" | "MacCyrillic" | "MacSimplifiedChineseGb2312" | "MacRomania" | "MacUkraine" | "MacLatin2" | "MacIcelandic" | "MacTurkish" | "MacCroatia" | "EbcdicUsCanada" | "EbcdicInternational" | "EbcdicMultilingualRoeceLatin2" | "EbcdicGreekModern" | "EbcdicTurkishLatin5" | "EbcdicGermany" | "EbcdicDenmarkNorway" | "EbcdicFinlandSweden" | "EbcdicItaly" | "EbcdicLatinAmericaSpain" | "EbcdicUnitedKingdom" | "EbcdicJapaneseKatakanaExtended" | "EbcdicFrance" | "EbcdicArabic" | "EbcdicGreek" | "EbcdicHebrew" | "EbcdicKoreanExtended" | "EbcdicThai" | "EbcdicIcelandic" | "EbcdicTurkish" | "EbcdicRussian" | "EbcdicSerbianBulgarian" | "EbcdicJapaneseKatakanaExtendedAndJapanese" | "EbcdicUsCanadaAndJapanese" | "EbcdicKoreanExtendedAndKorean" | "EbcdicSimplifiedChineseExtendedAndSimplifiedChinese" | "EbcdicUsCanadaAndTraditionalChinese" | "EbcdicJapaneseLatinExtendedAndJapanese" | "OemUnitedStates" | "OemGreek437G" | "OemBaltic" | "OemMultilingualLatinI" | "OemMultilingualLatinIi" | "OemCyrillic" | "OemTurkish" | "OemPortuguese" | "OemIcelandic" | "OemHebrew" | "OemCanadianFrench" | "OemArabic" | "OemNordic" | "OemCyrillicIi" | "OemModernGreek" | "EucJapanese" | "EucChineseSimplifiedChinese" | "EucKorean" | "EucTaiwaneseTraditionalChinese" | "IsciiDevanagari" | "IsciiBengali" | "IsciiTamil" | "IsciiTelugu" | "IsciiAssamese" | "IsciiOriya" | "IsciiKannada" | "IsciiMalayalam" | "IsciiGujarati" | "IsciiPunjabi" | "ArabicAsmo" | "ArabicTransparentAsmo" | "KoreanJohab" | "TaiwanCns" | "TaiwanTca" | "TaiwanEten" | "TaiwanIbm5550" | "TaiwanTeleText" | "TaiwanWang" | "Ia5Irv" | "Ia5German" | "Ia5Swedish" | "Ia5Norwegian" | "UsaAscii" | "T61" | "Iso6937NonSpacingAccent" | "Koi8R" | "ExtAlphaLowercase" | "Koi8U" | "Europa3" | "HzGbSimplifiedChinese" | "SimplifiedChineseGb18030" | "Utf7" | "Utf8";
Property Value

Word.DocumentEncoding | "Thai" | "JapaneseShiftJis" | "SimplifiedChineseGbk" | "Korean" | "TraditionalChineseBig5" | "UnicodeLittleEndian" | "UnicodeBigEndian" | "CentralEuropean" | "Cyrillic" | "Western" | "Greek" | "Turkish" | "Hebrew" | "Arabic" | "Baltic" | "Vietnamese" | "AutoDetect" | "JapaneseAutoDetect" | "SimplifiedChineseAutoDetect" | "KoreanAutoDetect" | "TraditionalChineseAutoDetect" | "CyrillicAutoDetect" | "GreekAutoDetect" | "ArabicAutoDetect" | "Iso88591Latin1" | "Iso88592CentralEurope" | "Iso88593Latin3" | "Iso88594Baltic" | "Iso88595Cyrillic" | "Iso88596Arabic" | "Iso88597Greek" | "Iso88598Hebrew" | "Iso88599Turkish" | "Iso885915Latin9" | "Iso88598HebrewLogical" | "Iso2022JpNoHalfwidthKatakana" | "Iso2022JpJisX02021984" | "Iso2022JpJisX02011989" | "Iso2022Kr" | "Iso2022CnTraditionalChinese" | "Iso2022CnSimplifiedChinese" | "MacRoman" | "MacJapanese" | "MacTraditionalChineseBig5" | "MacKorean" | "MacArabic" | "MacHebrew" | "MacGreek1" | "MacCyrillic" | "MacSimplifiedChineseGb2312" | "MacRomania" | "MacUkraine" | "MacLatin2" | "MacIcelandic" | "MacTurkish" | "MacCroatia" | "EbcdicUsCanada" | "EbcdicInternational" | "EbcdicMultilingualRoeceLatin2" | "EbcdicGreekModern" | "EbcdicTurkishLatin5" | "EbcdicGermany" | "EbcdicDenmarkNorway" | "EbcdicFinlandSweden" | "EbcdicItaly" | "EbcdicLatinAmericaSpain" | "EbcdicUnitedKingdom" | "EbcdicJapaneseKatakanaExtended" | "EbcdicFrance" | "EbcdicArabic" | "EbcdicGreek" | "EbcdicHebrew" | "EbcdicKoreanExtended" | "EbcdicThai" | "EbcdicIcelandic" | "EbcdicTurkish" | "EbcdicRussian" | "EbcdicSerbianBulgarian" | "EbcdicJapaneseKatakanaExtendedAndJapanese" | "EbcdicUsCanadaAndJapanese" | "EbcdicKoreanExtendedAndKorean" | "EbcdicSimplifiedChineseExtendedAndSimplifiedChinese" | "EbcdicUsCanadaAndTraditionalChinese" | "EbcdicJapaneseLatinExtendedAndJapanese" | "OemUnitedStates" | "OemGreek437G" | "OemBaltic" | "OemMultilingualLatinI" | "OemMultilingualLatinIi" | "OemCyrillic" | "OemTurkish" | "OemPortuguese" | "OemIcelandic" | "OemHebrew" | "OemCanadianFrench" | "OemArabic" | "OemNordic" | "OemCyrillicIi" | "OemModernGreek" | "EucJapanese" | "EucChineseSimplifiedChinese" | "EucKorean" | "EucTaiwaneseTraditionalChinese" | "IsciiDevanagari" | "IsciiBengali" | "IsciiTamil" | "IsciiTelugu" | "IsciiAssamese" | "IsciiOriya" | "IsciiKannada" | "IsciiMalayalam" | "IsciiGujarati" | "IsciiPunjabi" | "ArabicAsmo" | "ArabicTransparentAsmo" | "KoreanJohab" | "TaiwanCns" | "TaiwanTca" | "TaiwanEten" | "TaiwanIbm5550" | "TaiwanTeleText" | "TaiwanWang" | "Ia5Irv" | "Ia5German" | "Ia5Swedish" | "Ia5Norwegian" | "UsaAscii" | "T61" | "Iso6937NonSpacingAccent" | "Koi8R" | "ExtAlphaLowercase" | "Koi8U" | "Europa3" | "HzGbSimplifiedChinese" | "SimplifiedChineseGb18030" | "Utf7" | "Utf8"

Remarks

API set: WordApiDesktop 1.4

originalDocumentTitle

Gets the title of the original document after legal-blackline comparison.

TypeScript
Copy
readonly originalDocumentTitle: string;
Property Value

string

Remarks

API set: WordApiDesktop 1.4

pageSetup

Returns a PageSetup object that's associated with the document.

TypeScript
Copy
readonly pageSetup: Word.PageSetup;
Property Value
Word.PageSetup
Remarks

API set: WordApiDesktop 1.3

paragraphs

Gets a ParagraphCollection object that represents all the paragraphs in the document.

TypeScript
Copy
readonly paragraphs: Word.ParagraphCollection;
Property Value
Word.ParagraphCollection
Remarks

API set: WordApiDesktop 1.4

password

Sets a password that must be supplied to open the document.

TypeScript
Copy
password: string;
Property Value

string

Remarks

API set: WordApiDesktop 1.4

passwordEncryptionAlgorithm

Gets the algorithm used for password encryption.

TypeScript
Copy
readonly passwordEncryptionAlgorithm: string;
Property Value

string

Remarks

API set: WordApiDesktop 1.4

passwordEncryptionKeyLength

Gets the key length used for password encryption.

TypeScript
Copy
readonly passwordEncryptionKeyLength: number;
Property Value

number

Remarks

API set: WordApiDesktop 1.4

passwordEncryptionProvider

Gets the name of the password encryption provider.

TypeScript
Copy
readonly passwordEncryptionProvider: string;
Property Value

string

Remarks

API set: WordApiDesktop 1.4

path

Gets the disk or the web path to the document (excludes the document name).

TypeScript
Copy
readonly path: string;
Property Value

string

Remarks

API set: WordApiDesktop 1.4

printRevisions

Specifies whether revision marks are printed with the document.

TypeScript
Copy
printRevisions: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

properties

Gets the properties of the document.

TypeScript
Copy
readonly properties: Word.DocumentProperties;
Property Value
Word.DocumentProperties
Remarks

API set: WordApi 1.3

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/30-properties/get-built-in-properties.yaml

await Word.run(async (context) => {
    const builtInProperties: Word.DocumentProperties = context.document.properties;
    builtInProperties.load("*"); // Let's get all!

    await context.sync();
    console.log(JSON.stringify(builtInProperties, null, 4));
});

protectionType

Gets the protection type for the document.

TypeScript
Copy
readonly protectionType: Word.ProtectionType | "NoProtection" | "AllowOnlyRevisions" | "AllowOnlyComments" | "AllowOnlyFormFields" | "AllowOnlyReading";
Property Value

Word.ProtectionType | "NoProtection" | "AllowOnlyRevisions" | "AllowOnlyComments" | "AllowOnlyFormFields" | "AllowOnlyReading"

Remarks

API set: WordApiDesktop 1.4

readabilityStatistics

Gets a ReadabilityStatisticCollection object that represents the readability statistics for the document.

TypeScript
Copy
readonly readabilityStatistics: Word.ReadabilityStatisticCollection;
Property Value
Word.ReadabilityStatisticCollection
Remarks

API set: WordApiDesktop 1.4

readingLayoutSizeX

Specifies the width of pages in reading layout view when frozen.

TypeScript
Copy
readingLayoutSizeX: number;
Property Value

number

Remarks

API set: WordApiDesktop 1.4

readingLayoutSizeY

Specifies the height of pages in reading layout view when frozen.

TypeScript
Copy
readingLayoutSizeY: number;
Property Value

number

Remarks

API set: WordApiDesktop 1.4

readingModeIsLayoutFrozen

Specifies whether pages in reading layout view are frozen for handwritten markup.

TypeScript
Copy
readingModeIsLayoutFrozen: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

removePersonalInformationOnSave

Specifies whether Word removes user information upon saving.

TypeScript
Copy
removePersonalInformationOnSave: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

revisedDocumentTitle

Gets the title of the revised document after legal-blackline comparison.

TypeScript
Copy
readonly revisedDocumentTitle: string;
Property Value

string

Remarks

API set: WordApiDesktop 1.4

revisions

Gets the collection of revisions that represents the tracked changes in the document.

TypeScript
Copy
readonly revisions: Word.RevisionCollection;
Property Value
Word.RevisionCollection
Remarks

API set: WordApiDesktop 1.4

saved

Indicates whether the changes in the document have been saved. A value of true indicates that the document hasn't changed since it was saved.

TypeScript
Copy
readonly saved: boolean;
Property Value

boolean

Remarks

API set: WordApi 1.1

saveEncoding

Specifies the encoding used when saving the document.

TypeScript
Copy
saveEncoding: Word.DocumentEncoding | "Thai" | "JapaneseShiftJis" | "SimplifiedChineseGbk" | "Korean" | "TraditionalChineseBig5" | "UnicodeLittleEndian" | "UnicodeBigEndian" | "CentralEuropean" | "Cyrillic" | "Western" | "Greek" | "Turkish" | "Hebrew" | "Arabic" | "Baltic" | "Vietnamese" | "AutoDetect" | "JapaneseAutoDetect" | "SimplifiedChineseAutoDetect" | "KoreanAutoDetect" | "TraditionalChineseAutoDetect" | "CyrillicAutoDetect" | "GreekAutoDetect" | "ArabicAutoDetect" | "Iso88591Latin1" | "Iso88592CentralEurope" | "Iso88593Latin3" | "Iso88594Baltic" | "Iso88595Cyrillic" | "Iso88596Arabic" | "Iso88597Greek" | "Iso88598Hebrew" | "Iso88599Turkish" | "Iso885915Latin9" | "Iso88598HebrewLogical" | "Iso2022JpNoHalfwidthKatakana" | "Iso2022JpJisX02021984" | "Iso2022JpJisX02011989" | "Iso2022Kr" | "Iso2022CnTraditionalChinese" | "Iso2022CnSimplifiedChinese" | "MacRoman" | "MacJapanese" | "MacTraditionalChineseBig5" | "MacKorean" | "MacArabic" | "MacHebrew" | "MacGreek1" | "MacCyrillic" | "MacSimplifiedChineseGb2312" | "MacRomania" | "MacUkraine" | "MacLatin2" | "MacIcelandic" | "MacTurkish" | "MacCroatia" | "EbcdicUsCanada" | "EbcdicInternational" | "EbcdicMultilingualRoeceLatin2" | "EbcdicGreekModern" | "EbcdicTurkishLatin5" | "EbcdicGermany" | "EbcdicDenmarkNorway" | "EbcdicFinlandSweden" | "EbcdicItaly" | "EbcdicLatinAmericaSpain" | "EbcdicUnitedKingdom" | "EbcdicJapaneseKatakanaExtended" | "EbcdicFrance" | "EbcdicArabic" | "EbcdicGreek" | "EbcdicHebrew" | "EbcdicKoreanExtended" | "EbcdicThai" | "EbcdicIcelandic" | "EbcdicTurkish" | "EbcdicRussian" | "EbcdicSerbianBulgarian" | "EbcdicJapaneseKatakanaExtendedAndJapanese" | "EbcdicUsCanadaAndJapanese" | "EbcdicKoreanExtendedAndKorean" | "EbcdicSimplifiedChineseExtendedAndSimplifiedChinese" | "EbcdicUsCanadaAndTraditionalChinese" | "EbcdicJapaneseLatinExtendedAndJapanese" | "OemUnitedStates" | "OemGreek437G" | "OemBaltic" | "OemMultilingualLatinI" | "OemMultilingualLatinIi" | "OemCyrillic" | "OemTurkish" | "OemPortuguese" | "OemIcelandic" | "OemHebrew" | "OemCanadianFrench" | "OemArabic" | "OemNordic" | "OemCyrillicIi" | "OemModernGreek" | "EucJapanese" | "EucChineseSimplifiedChinese" | "EucKorean" | "EucTaiwaneseTraditionalChinese" | "IsciiDevanagari" | "IsciiBengali" | "IsciiTamil" | "IsciiTelugu" | "IsciiAssamese" | "IsciiOriya" | "IsciiKannada" | "IsciiMalayalam" | "IsciiGujarati" | "IsciiPunjabi" | "ArabicAsmo" | "ArabicTransparentAsmo" | "KoreanJohab" | "TaiwanCns" | "TaiwanTca" | "TaiwanEten" | "TaiwanIbm5550" | "TaiwanTeleText" | "TaiwanWang" | "Ia5Irv" | "Ia5German" | "Ia5Swedish" | "Ia5Norwegian" | "UsaAscii" | "T61" | "Iso6937NonSpacingAccent" | "Koi8R" | "ExtAlphaLowercase" | "Koi8U" | "Europa3" | "HzGbSimplifiedChinese" | "SimplifiedChineseGb18030" | "Utf7" | "Utf8";
Property Value

Word.DocumentEncoding | "Thai" | "JapaneseShiftJis" | "SimplifiedChineseGbk" | "Korean" | "TraditionalChineseBig5" | "UnicodeLittleEndian" | "UnicodeBigEndian" | "CentralEuropean" | "Cyrillic" | "Western" | "Greek" | "Turkish" | "Hebrew" | "Arabic" | "Baltic" | "Vietnamese" | "AutoDetect" | "JapaneseAutoDetect" | "SimplifiedChineseAutoDetect" | "KoreanAutoDetect" | "TraditionalChineseAutoDetect" | "CyrillicAutoDetect" | "GreekAutoDetect" | "ArabicAutoDetect" | "Iso88591Latin1" | "Iso88592CentralEurope" | "Iso88593Latin3" | "Iso88594Baltic" | "Iso88595Cyrillic" | "Iso88596Arabic" | "Iso88597Greek" | "Iso88598Hebrew" | "Iso88599Turkish" | "Iso885915Latin9" | "Iso88598HebrewLogical" | "Iso2022JpNoHalfwidthKatakana" | "Iso2022JpJisX02021984" | "Iso2022JpJisX02011989" | "Iso2022Kr" | "Iso2022CnTraditionalChinese" | "Iso2022CnSimplifiedChinese" | "MacRoman" | "MacJapanese" | "MacTraditionalChineseBig5" | "MacKorean" | "MacArabic" | "MacHebrew" | "MacGreek1" | "MacCyrillic" | "MacSimplifiedChineseGb2312" | "MacRomania" | "MacUkraine" | "MacLatin2" | "MacIcelandic" | "MacTurkish" | "MacCroatia" | "EbcdicUsCanada" | "EbcdicInternational" | "EbcdicMultilingualRoeceLatin2" | "EbcdicGreekModern" | "EbcdicTurkishLatin5" | "EbcdicGermany" | "EbcdicDenmarkNorway" | "EbcdicFinlandSweden" | "EbcdicItaly" | "EbcdicLatinAmericaSpain" | "EbcdicUnitedKingdom" | "EbcdicJapaneseKatakanaExtended" | "EbcdicFrance" | "EbcdicArabic" | "EbcdicGreek" | "EbcdicHebrew" | "EbcdicKoreanExtended" | "EbcdicThai" | "EbcdicIcelandic" | "EbcdicTurkish" | "EbcdicRussian" | "EbcdicSerbianBulgarian" | "EbcdicJapaneseKatakanaExtendedAndJapanese" | "EbcdicUsCanadaAndJapanese" | "EbcdicKoreanExtendedAndKorean" | "EbcdicSimplifiedChineseExtendedAndSimplifiedChinese" | "EbcdicUsCanadaAndTraditionalChinese" | "EbcdicJapaneseLatinExtendedAndJapanese" | "OemUnitedStates" | "OemGreek437G" | "OemBaltic" | "OemMultilingualLatinI" | "OemMultilingualLatinIi" | "OemCyrillic" | "OemTurkish" | "OemPortuguese" | "OemIcelandic" | "OemHebrew" | "OemCanadianFrench" | "OemArabic" | "OemNordic" | "OemCyrillicIi" | "OemModernGreek" | "EucJapanese" | "EucChineseSimplifiedChinese" | "EucKorean" | "EucTaiwaneseTraditionalChinese" | "IsciiDevanagari" | "IsciiBengali" | "IsciiTamil" | "IsciiTelugu" | "IsciiAssamese" | "IsciiOriya" | "IsciiKannada" | "IsciiMalayalam" | "IsciiGujarati" | "IsciiPunjabi" | "ArabicAsmo" | "ArabicTransparentAsmo" | "KoreanJohab" | "TaiwanCns" | "TaiwanTca" | "TaiwanEten" | "TaiwanIbm5550" | "TaiwanTeleText" | "TaiwanWang" | "Ia5Irv" | "Ia5German" | "Ia5Swedish" | "Ia5Norwegian" | "UsaAscii" | "T61" | "Iso6937NonSpacingAccent" | "Koi8R" | "ExtAlphaLowercase" | "Koi8U" | "Europa3" | "HzGbSimplifiedChinese" | "SimplifiedChineseGb18030" | "Utf7" | "Utf8"

Remarks

API set: WordApiDesktop 1.4

saveFormat

Gets the file format of the document.

TypeScript
Copy
readonly saveFormat: Word.FileSaveFormat | "Document" | "Template" | "Text" | "TextLineBreaks" | "DosText" | "DosTextLineBreaks" | "Rtf" | "UnicodeText" | "Html" | "WebArchive" | "FilteredHtml" | "Xml" | "XmlDocument" | "XmlDocumentMacroEnabled" | "XmlTemplate" | "XmlTemplateMacroEnabled" | "DocumentDefault" | "Pdf" | "Xps" | "FlatXml" | "FlatXmlMacroEnabled" | "FlatXmlTemplate" | "FlatXmlTemplateMacroEnabled" | "OpenDocumentText" | "StrictOpenXmlDocument";
Property Value

Word.FileSaveFormat | "Document" | "Template" | "Text" | "TextLineBreaks" | "DosText" | "DosTextLineBreaks" | "Rtf" | "UnicodeText" | "Html" | "WebArchive" | "FilteredHtml" | "Xml" | "XmlDocument" | "XmlDocumentMacroEnabled" | "XmlTemplate" | "XmlTemplateMacroEnabled" | "DocumentDefault" | "Pdf" | "Xps" | "FlatXml" | "FlatXmlMacroEnabled" | "FlatXmlTemplate" | "FlatXmlTemplateMacroEnabled" | "OpenDocumentText" | "StrictOpenXmlDocument"

Remarks

API set: WordApiDesktop 1.4

sections

Gets the collection of Section objects in the document.

TypeScript
Copy
readonly sections: Word.SectionCollection;
Property Value
Word.SectionCollection
Remarks

API set: WordApi 1.1

selection

Returns a Selection object that represents the current selection in the document.

TypeScript
Copy
readonly selection: Word.Selection;
Property Value
Word.Selection
Remarks

API set: WordApiDesktop 1.4

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/55-selection/insert-formula.yaml

// Inserts a formula field without specifying the formula expression.
// Word determines the formula automatically based on adjacent cell values:
// if there are values above the cell, it inserts =SUM(ABOVE);
// if there are values to the left, it inserts =SUM(LEFT).
// The selection must be in a table cell with at least one adjacent cell that contains a value.
await Word.run(async (context) => {
  const options: Word.SelectionInsertFormulaOptions = {
    numberFormat: "#,##0.00",
  };
  context.document.selection.insertFormula(options);
  await context.sync();

  console.log("Inserted formula (auto-determined by Word) with number format.");
});

sentences

Gets the RangeScopedCollection object that represents all the sentences in the document.

TypeScript
Copy
readonly sentences: Word.RangeScopedCollection;
Property Value
Word.RangeScopedCollection
Remarks

API set: WordApiDesktop 1.4

settings

Gets the add-in's settings in the document.

TypeScript
Copy
readonly settings: Word.SettingCollection;
Property Value
Word.SettingCollection
Remarks

API set: WordApi 1.4

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-settings.yaml

// Gets all custom settings this add-in set on this document.
await Word.run(async (context) => {
  const settings: Word.SettingCollection = context.document.settings;
  settings.load("items");
  await context.sync();

  if (settings.items.length == 0) {
    console.log("There are no settings.");
  } else {
    console.log("All settings:");
    for (let i = 0; i < settings.items.length; i++) {
      console.log(settings.items[i]);
    }
  }
});

spellingErrors

Gets a RangeCollection object that represents the words identified as spelling errors in the document.

TypeScript
Copy
readonly spellingErrors: Word.RangeCollection;
Property Value
Word.RangeCollection
Remarks

API set: WordApiDesktop 1.4

storyRanges

Gets a RangeCollection object that represents all the stories in the document.

TypeScript
Copy
readonly storyRanges: Word.RangeCollection;
Property Value
Word.RangeCollection
Remarks

API set: WordApiDesktop 1.4

styles

Gets a StyleCollection for the document.

TypeScript
Copy
readonly styles: Word.StyleCollection;
Property Value
Word.StyleCollection
Remarks

API set: WordApiDesktop 1.4

tableOfAuthoritiesCategories

Returns a TableOfAuthoritiesCategoryCollection object that represents the available table of authorities categories in the document.

TypeScript
Copy
readonly tableOfAuthoritiesCategories: Word.TableOfAuthoritiesCategoryCollection;
Property Value
Word.TableOfAuthoritiesCategoryCollection
Remarks

API set: WordApiDesktop 1.4

tables

Gets a TableCollection object that represents all the tables in the document.

TypeScript
Copy
readonly tables: Word.TableCollection;
Property Value
Word.TableCollection
Remarks

API set: WordApiDesktop 1.4

tablesOfAuthorities

Returns a TableOfAuthoritiesCollection object that represents all the tables of authorities in the document.

TypeScript
Copy
readonly tablesOfAuthorities: Word.TableOfAuthoritiesCollection;
Property Value
Word.TableOfAuthoritiesCollection
Remarks

API set: WordApiDesktop 1.4

tablesOfContents

Returns a TableOfContentsCollection object that represents all the tables of contents in the document.

TypeScript
Copy
readonly tablesOfContents: Word.TableOfContentsCollection;
Property Value
Word.TableOfContentsCollection
Remarks

API set: WordApiDesktop 1.4

tablesOfFigures

Returns a TableOfFiguresCollection object that represents all the tables of figures in the document.

TypeScript
Copy
readonly tablesOfFigures: Word.TableOfFiguresCollection;
Property Value
Word.TableOfFiguresCollection
Remarks

API set: WordApiDesktop 1.4

textEncoding

Specifies the encoding for saving as encoded text.

TypeScript
Copy
textEncoding: Word.DocumentEncoding | "Thai" | "JapaneseShiftJis" | "SimplifiedChineseGbk" | "Korean" | "TraditionalChineseBig5" | "UnicodeLittleEndian" | "UnicodeBigEndian" | "CentralEuropean" | "Cyrillic" | "Western" | "Greek" | "Turkish" | "Hebrew" | "Arabic" | "Baltic" | "Vietnamese" | "AutoDetect" | "JapaneseAutoDetect" | "SimplifiedChineseAutoDetect" | "KoreanAutoDetect" | "TraditionalChineseAutoDetect" | "CyrillicAutoDetect" | "GreekAutoDetect" | "ArabicAutoDetect" | "Iso88591Latin1" | "Iso88592CentralEurope" | "Iso88593Latin3" | "Iso88594Baltic" | "Iso88595Cyrillic" | "Iso88596Arabic" | "Iso88597Greek" | "Iso88598Hebrew" | "Iso88599Turkish" | "Iso885915Latin9" | "Iso88598HebrewLogical" | "Iso2022JpNoHalfwidthKatakana" | "Iso2022JpJisX02021984" | "Iso2022JpJisX02011989" | "Iso2022Kr" | "Iso2022CnTraditionalChinese" | "Iso2022CnSimplifiedChinese" | "MacRoman" | "MacJapanese" | "MacTraditionalChineseBig5" | "MacKorean" | "MacArabic" | "MacHebrew" | "MacGreek1" | "MacCyrillic" | "MacSimplifiedChineseGb2312" | "MacRomania" | "MacUkraine" | "MacLatin2" | "MacIcelandic" | "MacTurkish" | "MacCroatia" | "EbcdicUsCanada" | "EbcdicInternational" | "EbcdicMultilingualRoeceLatin2" | "EbcdicGreekModern" | "EbcdicTurkishLatin5" | "EbcdicGermany" | "EbcdicDenmarkNorway" | "EbcdicFinlandSweden" | "EbcdicItaly" | "EbcdicLatinAmericaSpain" | "EbcdicUnitedKingdom" | "EbcdicJapaneseKatakanaExtended" | "EbcdicFrance" | "EbcdicArabic" | "EbcdicGreek" | "EbcdicHebrew" | "EbcdicKoreanExtended" | "EbcdicThai" | "EbcdicIcelandic" | "EbcdicTurkish" | "EbcdicRussian" | "EbcdicSerbianBulgarian" | "EbcdicJapaneseKatakanaExtendedAndJapanese" | "EbcdicUsCanadaAndJapanese" | "EbcdicKoreanExtendedAndKorean" | "EbcdicSimplifiedChineseExtendedAndSimplifiedChinese" | "EbcdicUsCanadaAndTraditionalChinese" | "EbcdicJapaneseLatinExtendedAndJapanese" | "OemUnitedStates" | "OemGreek437G" | "OemBaltic" | "OemMultilingualLatinI" | "OemMultilingualLatinIi" | "OemCyrillic" | "OemTurkish" | "OemPortuguese" | "OemIcelandic" | "OemHebrew" | "OemCanadianFrench" | "OemArabic" | "OemNordic" | "OemCyrillicIi" | "OemModernGreek" | "EucJapanese" | "EucChineseSimplifiedChinese" | "EucKorean" | "EucTaiwaneseTraditionalChinese" | "IsciiDevanagari" | "IsciiBengali" | "IsciiTamil" | "IsciiTelugu" | "IsciiAssamese" | "IsciiOriya" | "IsciiKannada" | "IsciiMalayalam" | "IsciiGujarati" | "IsciiPunjabi" | "ArabicAsmo" | "ArabicTransparentAsmo" | "KoreanJohab" | "TaiwanCns" | "TaiwanTca" | "TaiwanEten" | "TaiwanIbm5550" | "TaiwanTeleText" | "TaiwanWang" | "Ia5Irv" | "Ia5German" | "Ia5Swedish" | "Ia5Norwegian" | "UsaAscii" | "T61" | "Iso6937NonSpacingAccent" | "Koi8R" | "ExtAlphaLowercase" | "Koi8U" | "Europa3" | "HzGbSimplifiedChinese" | "SimplifiedChineseGb18030" | "Utf7" | "Utf8";
Property Value

Word.DocumentEncoding | "Thai" | "JapaneseShiftJis" | "SimplifiedChineseGbk" | "Korean" | "TraditionalChineseBig5" | "UnicodeLittleEndian" | "UnicodeBigEndian" | "CentralEuropean" | "Cyrillic" | "Western" | "Greek" | "Turkish" | "Hebrew" | "Arabic" | "Baltic" | "Vietnamese" | "AutoDetect" | "JapaneseAutoDetect" | "SimplifiedChineseAutoDetect" | "KoreanAutoDetect" | "TraditionalChineseAutoDetect" | "CyrillicAutoDetect" | "GreekAutoDetect" | "ArabicAutoDetect" | "Iso88591Latin1" | "Iso88592CentralEurope" | "Iso88593Latin3" | "Iso88594Baltic" | "Iso88595Cyrillic" | "Iso88596Arabic" | "Iso88597Greek" | "Iso88598Hebrew" | "Iso88599Turkish" | "Iso885915Latin9" | "Iso88598HebrewLogical" | "Iso2022JpNoHalfwidthKatakana" | "Iso2022JpJisX02021984" | "Iso2022JpJisX02011989" | "Iso2022Kr" | "Iso2022CnTraditionalChinese" | "Iso2022CnSimplifiedChinese" | "MacRoman" | "MacJapanese" | "MacTraditionalChineseBig5" | "MacKorean" | "MacArabic" | "MacHebrew" | "MacGreek1" | "MacCyrillic" | "MacSimplifiedChineseGb2312" | "MacRomania" | "MacUkraine" | "MacLatin2" | "MacIcelandic" | "MacTurkish" | "MacCroatia" | "EbcdicUsCanada" | "EbcdicInternational" | "EbcdicMultilingualRoeceLatin2" | "EbcdicGreekModern" | "EbcdicTurkishLatin5" | "EbcdicGermany" | "EbcdicDenmarkNorway" | "EbcdicFinlandSweden" | "EbcdicItaly" | "EbcdicLatinAmericaSpain" | "EbcdicUnitedKingdom" | "EbcdicJapaneseKatakanaExtended" | "EbcdicFrance" | "EbcdicArabic" | "EbcdicGreek" | "EbcdicHebrew" | "EbcdicKoreanExtended" | "EbcdicThai" | "EbcdicIcelandic" | "EbcdicTurkish" | "EbcdicRussian" | "EbcdicSerbianBulgarian" | "EbcdicJapaneseKatakanaExtendedAndJapanese" | "EbcdicUsCanadaAndJapanese" | "EbcdicKoreanExtendedAndKorean" | "EbcdicSimplifiedChineseExtendedAndSimplifiedChinese" | "EbcdicUsCanadaAndTraditionalChinese" | "EbcdicJapaneseLatinExtendedAndJapanese" | "OemUnitedStates" | "OemGreek437G" | "OemBaltic" | "OemMultilingualLatinI" | "OemMultilingualLatinIi" | "OemCyrillic" | "OemTurkish" | "OemPortuguese" | "OemIcelandic" | "OemHebrew" | "OemCanadianFrench" | "OemArabic" | "OemNordic" | "OemCyrillicIi" | "OemModernGreek" | "EucJapanese" | "EucChineseSimplifiedChinese" | "EucKorean" | "EucTaiwaneseTraditionalChinese" | "IsciiDevanagari" | "IsciiBengali" | "IsciiTamil" | "IsciiTelugu" | "IsciiAssamese" | "IsciiOriya" | "IsciiKannada" | "IsciiMalayalam" | "IsciiGujarati" | "IsciiPunjabi" | "ArabicAsmo" | "ArabicTransparentAsmo" | "KoreanJohab" | "TaiwanCns" | "TaiwanTca" | "TaiwanEten" | "TaiwanIbm5550" | "TaiwanTeleText" | "TaiwanWang" | "Ia5Irv" | "Ia5German" | "Ia5Swedish" | "Ia5Norwegian" | "UsaAscii" | "T61" | "Iso6937NonSpacingAccent" | "Koi8R" | "ExtAlphaLowercase" | "Koi8U" | "Europa3" | "HzGbSimplifiedChinese" | "SimplifiedChineseGb18030" | "Utf7" | "Utf8"

Remarks

API set: WordApiDesktop 1.4

textLineEnding

Specifies how Word marks line and paragraph breaks in text files.

TypeScript
Copy
textLineEnding: Word.LineEndingType | "Crlf" | "CrOnly" | "LfOnly" | "Lfcr" | "Lsps";
Property Value

Word.LineEndingType | "Crlf" | "CrOnly" | "LfOnly" | "Lfcr" | "Lsps"

Remarks

API set: WordApiDesktop 1.4

trackedChangesAreDateAndTimeRemoved

Specifies whether to remove or store date and time metadata for tracked changes.

TypeScript
Copy
trackedChangesAreDateAndTimeRemoved: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

trackFormatting

Specifies whether to track formatting changes when change tracking is on.

TypeScript
Copy
trackFormatting: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

trackMoves

Specifies whether to mark moved text when Track Changes is on.

TypeScript
Copy
trackMoves: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

trackRevisions

Specifies whether changes are tracked in the document.

TypeScript
Copy
trackRevisions: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

type

Gets the document type (template or document).

TypeScript
Copy
readonly type: Word.DocumentType | "Document" | "Template" | "Frameset";
Property Value

Word.DocumentType | "Document" | "Template" | "Frameset"

Remarks

API set: WordApiDesktop 1.4

webSettings

Gets the WebSettings object for webpage-related attributes.

TypeScript
Copy
readonly webSettings: Word.WebSettings;
Property Value
Word.WebSettings
Remarks

API set: WordApiDesktop 1.4

windows

Gets the collection of Word.Window objects for the document.

TypeScript
Copy
readonly windows: Word.WindowCollection;
Property Value
Word.WindowCollection
Remarks

API set: WordApiDesktop 1.2

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/35-ranges/get-pages.yaml

await Word.run(async (context) => {
  // Gets the document windows.
  const windows: Word.WindowCollection = context.document.windows;
  windows.load("windows/items/length");

  await context.sync();

  console.log(`Number of windows for this document: ${windows.items.length}`);
});

words

Gets the RangeScopedCollection object that represents each word in the document.

TypeScript
Copy
readonly words: Word.RangeScopedCollection;
Property Value
Word.RangeScopedCollection
Remarks

API set: WordApiDesktop 1.4

writePassword

Sets a password for saving changes to the document.

TypeScript
Copy
writePassword: string;
Property Value

string

Remarks

API set: WordApiDesktop 1.4

xmlAreAdvancedErrorsShown

Specifies whether error messages are generated from built-in Word messages or MSXML (Microsoft XML).

TypeScript
Copy
xmlAreAdvancedErrorsShown: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

xmlIsXsltUsedWhenSaving

Specifies whether to save a document through an Extensible Stylesheet Language Transformation (XSLT).

TypeScript
Copy
xmlIsXsltUsedWhenSaving: boolean;
Property Value

boolean

Remarks

API set: WordApiDesktop 1.4

xmlSaveThroughXslt

Specifies the path and file name for the XSLT to apply when saving a document.

TypeScript
Copy
xmlSaveThroughXslt: string;
Property Value

string

Remarks

API set: WordApiDesktop 1.4

Method Details
acceptAllRevisions()

Accepts all tracked changes in the document.

TypeScript
Copy
acceptAllRevisions(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

acceptAllRevisionsShown()

Accepts all revisions in the document that are displayed on the screen.

TypeScript
Copy
acceptAllRevisionsShown(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

activate()

Activates the document so that it becomes the active document.

TypeScript
Copy
activate(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

addStyle(name, type)

Adds a style into the document by name and type.

TypeScript
Copy
addStyle(name: string, type: Word.StyleType): Word.Style;
Parameters
name

string

A string representing the style name.

type
Word.StyleType

The style type, including character, list, paragraph, or table.

Returns
Word.Style
Remarks

API set: WordApi 1.5

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-styles.yaml

// Adds a new style.
await Word.run(async (context) => {
  const newStyleName = (document.getElementById("new-style-name") as HTMLInputElement).value;
  if (newStyleName == "") {
    console.warn("Enter a style name to add.");
    return;
  }

  const style: Word.Style = context.document.getStyles().getByNameOrNullObject(newStyleName);
  style.load();
  await context.sync();

  if (!style.isNullObject) {
    console.warn(
      `There's an existing style with the same name '${newStyleName}'! Please provide another style name.`
    );
    return;
  }

  const newStyleType = ((document.getElementById("new-style-type") as HTMLSelectElement).value as unknown) as Word.StyleType;
  context.document.addStyle(newStyleName, newStyleType);
  await context.sync();

  console.log(newStyleName + " has been added to the style list.");
});

addStyle(name, type)

Adds a style into the document by name and type.

TypeScript
Copy
addStyle(name: string, type: "Character" | "List" | "Paragraph" | "Table"): Word.Style;
Parameters
name

string

A string representing the style name.

type

"Character" | "List" | "Paragraph" | "Table"

The style type, including character, list, paragraph, or table.

Returns
Word.Style
Remarks

API set: WordApi 1.5

addToFavorites()

Creates a shortcut to the document or hyperlink and adds it to the Favorites folder.

TypeScript
Copy
addToFavorites(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

applyQuickStyleSet(style)

Applies the specified Quick Style set to the document.

TypeScript
Copy
applyQuickStyleSet(style: Word.ApplyQuickStyleSet): void;
Parameters
style
Word.ApplyQuickStyleSet

The style set to apply.

Returns

void

Remarks

API set: WordApiDesktop 1.4

applyQuickStyleSet(style)

Applies the specified Quick Style set to the document.

TypeScript
Copy
applyQuickStyleSet(style: "SessionStart" | "Template"): void;
Parameters
style

"SessionStart" | "Template"

The style set to apply.

Returns

void

Remarks

API set: WordApiDesktop 1.4

applyTheme(name)

Applies the specified theme to this document.

TypeScript
Copy
applyTheme(name: string): void;
Parameters
name

string

The name of the theme.

Returns

void

Remarks

API set: WordApiDesktop 1.4

autoFormat()

Automatically formats the document.

TypeScript
Copy
autoFormat(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

canCheckin()

Returns true if Microsoft Word can check in the document to a server.

TypeScript
Copy
canCheckin(): OfficeExtension.ClientResult<boolean>;
Returns

OfficeExtension.ClientResult<boolean>

true if the document can be checked in; otherwise, false.

Remarks

API set: WordApiDesktop 1.4

checkConsistencyJapanese()

Searches all text in a Japanese language document and displays instances where character usage is inconsistent for the same words.

TypeScript
Copy
checkConsistencyJapanese(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

checkGrammar()

Begins a spelling and grammar check for the document.

TypeScript
Copy
checkGrammar(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

checkIn(options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Checks in the document from the local computer to a server and sets the local document to read-only so that it cannot be edited locally.

TypeScript
Copy
checkIn(options?: Word.DocumentCheckInOptions): void;
Parameters
options
Word.DocumentCheckInOptions

Optional. Configuration options for checking in the document.

Returns

void

Remarks

API set: WordApi BETA (PREVIEW ONLY)

checkInWithVersion(options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Saves the document to a server from a local computer, and sets the local document to read-only so that it cannot be edited locally.

TypeScript
Copy
checkInWithVersion(options?: Word.DocumentCheckInWithVersionOptions): void;
Parameters
options
Word.DocumentCheckInWithVersionOptions

Optional. Configuration options for checking in the document with version control.

Returns

void

Remarks

API set: WordApi BETA (PREVIEW ONLY)

checkSpelling(options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Begins a spelling check for the document.

TypeScript
Copy
checkSpelling(options?: Word.DocumentCheckSpellingOptions): void;
Parameters
options
Word.DocumentCheckSpellingOptions

Optional. Configuration options for the spell checking operation.

Returns

void

Remarks

API set: WordApi BETA (PREVIEW ONLY)

close(closeBehavior)

Closes the current document.

Note: This API isn't supported in Word on the web.

TypeScript
Copy
close(closeBehavior?: Word.CloseBehavior): void;
Parameters
closeBehavior
Word.CloseBehavior

Optional. The close behavior must be save or skipSave. Default value is save.

Returns

void

Remarks

API set: WordApi 1.5

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/save-close.yaml

// Closes the document with default behavior
// for current state of the document.
await Word.run(async (context) => {
  context.document.close();
});

close(closeBehavior)

Closes the current document.

Note: This API isn't supported in Word on the web.

TypeScript
Copy
close(closeBehavior?: "Save" | "SkipSave"): void;
Parameters
closeBehavior

"Save" | "SkipSave"

Optional. The close behavior must be save or skipSave. Default value is save.

Returns

void

Remarks

API set: WordApi 1.5

closePrintPreview()

Switches the document from print preview to the previous view.

TypeScript
Copy
closePrintPreview(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

compare(filePath, documentCompareOptions)

Displays revision marks that indicate where the specified document differs from another document.

TypeScript
Copy
compare(filePath: string, documentCompareOptions?: Word.DocumentCompareOptions): void;
Parameters
filePath

string

The path of the document with which the specified document is compared.

documentCompareOptions
Word.DocumentCompareOptions

Optional. The additional options that specifies the behavior of comparing document.

Returns

void

Remarks

API set: WordApiDesktop 1.1

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/compare-documents.yaml

// Compares the current document with a specified external document.
await Word.run(async (context) => {
  // Absolute path of an online or local document.
  const filePath = (document.getElementById("filePath") as HTMLInputElement).value;
  // Options that configure the compare operation.
  const options: Word.DocumentCompareOptions = {
    compareTarget: Word.CompareTarget.compareTargetCurrent,
    detectFormatChanges: false
    // Other options you choose...
    };
  context.document.compare(filePath, options);

  await context.sync();

  console.log("Differences shown in the current document.");
});

compareFromBase64(base64File, documentCompareOptions)

Displays revision marks that indicate where the specified document differs from another document.

TypeScript
Copy
compareFromBase64(base64File: string, documentCompareOptions?: Word.DocumentCompareOptions): void;
Parameters
base64File

string

The Base64-encoded content of the document with which the specified document is compared.

documentCompareOptions
Word.DocumentCompareOptions

Optional. The additional options that specify the behavior for comparing the documents. Note that the compareTarget option isn't allowed to be compareTargetSelected in this API.

Returns

void

Remarks

API set: WordApiDesktop 1.2

computeStatistics(statistic, includeFootnotesAndEndnotes)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Returns a statistic based on the contents of the document.

TypeScript
Copy
computeStatistics(statistic: Word.StatisticType, includeFootnotesAndEndnotes?: boolean): OfficeExtension.ClientResult<number>;
Parameters
statistic
Word.StatisticType

The type of statistic to return.

includeFootnotesAndEndnotes

boolean

Optional. Whether to include footnotes and endnotes. The default value is false.

Returns

OfficeExtension.ClientResult<number>

Remarks

API set: WordApi BETA (PREVIEW ONLY)

computeStatistics(statistic, includeFootnotesAndEndnotes)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Returns a statistic based on the contents of the document.

TypeScript
Copy
computeStatistics(statistic: "Words" | "Lines" | "Pages" | "Characters" | "Paragraphs" | "CharactersWithSpaces" | "FarEastCharacters", includeFootnotesAndEndnotes?: boolean): OfficeExtension.ClientResult<number>;
Parameters
statistic

"Words" | "Lines" | "Pages" | "Characters" | "Paragraphs" | "CharactersWithSpaces" | "FarEastCharacters"

The type of statistic to return.

includeFootnotesAndEndnotes

boolean

Optional. Whether to include footnotes and endnotes. The default value is false.

Returns

OfficeExtension.ClientResult<number>

Remarks

API set: WordApi BETA (PREVIEW ONLY)

convert()

Converts the file to the newest format and enables all features.

TypeScript
Copy
convert(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

convertAutoHyphens()

Converts automatic hyphens to manual hyphens.

TypeScript
Copy
convertAutoHyphens(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

convertNumbersToText(numberType)

Changes the list numbers and LISTNUM fields in the document to text.

TypeScript
Copy
convertNumbersToText(numberType?: Word.NumberType): void;
Parameters
numberType
Word.NumberType

Optional. The type of numbering to convert.

Returns

void

Remarks

API set: WordApiDesktop 1.4

convertNumbersToText(numberType)

Changes the list numbers and LISTNUM fields in the document to text.

TypeScript
Copy
convertNumbersToText(numberType?: "Paragraph" | "ListNum" | "AllNumbers"): void;
Parameters
numberType

"Paragraph" | "ListNum" | "AllNumbers"

Optional. The type of numbering to convert.

Returns

void

Remarks

API set: WordApiDesktop 1.4

convertVietnameseDocument(codePageOrigin)

Reconverts a Vietnamese document to Unicode using a code page other than the default.

TypeScript
Copy
convertVietnameseDocument(codePageOrigin: number): void;
Parameters
codePageOrigin

number

The code page to use.

Returns

void

Remarks

API set: WordApiDesktop 1.4

copyStylesFromTemplate(StyleTemplate)

Copies styles from the specified template to the document.

TypeScript
Copy
copyStylesFromTemplate(StyleTemplate: string): void;
Parameters
StyleTemplate

string

The template to copy styles from.

Returns

void

Remarks

API set: WordApiDesktop 1.4

countNumberedItems(options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Returns the number of bulleted or numbered items and LISTNUM fields in the document.

TypeScript
Copy
countNumberedItems(options?: Word.DocumentCountNumberedItemsOptions): OfficeExtension.ClientResult<number>;
Parameters
options
Word.DocumentCountNumberedItemsOptions

Optional. Configuration options for counting numbered items.

Returns

OfficeExtension.ClientResult<number>

The count of numbered items.

Remarks

API set: WordApi BETA (PREVIEW ONLY)

deleteAllComments()

Deletes all comments from the document.

TypeScript
Copy
deleteAllComments(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

deleteAllCommentsShown()

Deletes all revisions in the document that are displayed on the screen.

TypeScript
Copy
deleteAllCommentsShown(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

deleteAllInkAnnotations()

Deletes all handwritten ink annotations in the document.

TypeScript
Copy
deleteAllInkAnnotations(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

deleteBookmark(name)

Deletes a bookmark, if it exists, from the document.

TypeScript
Copy
deleteBookmark(name: string): void;
Parameters
name

string

The case-insensitive bookmark name.

Returns

void

Remarks

API set: WordApi 1.4

detectLanguage()

Analyzes the document text to determine the language.

TypeScript
Copy
detectLanguage(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.3

endReview(options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Terminates a review of the file that has been sent for review.

TypeScript
Copy
endReview(options?: Word.DocumentEndReviewOptions): void;
Parameters
options
Word.DocumentEndReviewOptions

Optional. Configuration options for ending the review process.

Returns

void

Remarks

API set: WordApi BETA (PREVIEW ONLY)

exportAsFixedFormat(outputFileName, exportFormat, options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Saves the document in PDF or XPS format.

TypeScript
Copy
exportAsFixedFormat(outputFileName: string, exportFormat: Word.ExportFormat, options?: Word.DocumentExportAsFixedFormatOptions): void;
Parameters
outputFileName

string

The name of the output file.

exportFormat
Word.ExportFormat

The export format.

options
Word.DocumentExportAsFixedFormatOptions

Optional. Configuration options for the export operation.

Returns

void

Remarks

API set: WordApi BETA (PREVIEW ONLY)

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/99-preview-apis/export.yaml

await Word.run(async (context) => {
  const document: Word.Document = context.document;

  // Export the current document as a PDF saved in your default location, usually Documents.
  const filename = `exported-doc-${getCurrentDate()}.pdf`;
  console.log(`File name: ${filename}`);
  const options: Word.DocumentExportAsFixedFormatOptions = {
    item: Word.ExportItem.documentContent,
    openAfterExport: true,
    optimizeFor: Word.ExportOptimizeFor.onScreen,
  };

  // If a file with the same name already exists at the default location, it's silently overwritten.
  document.exportAsFixedFormat(filename, Word.ExportFormat.pdf, options);

  await context.sync();
});

exportAsFixedFormat(outputFileName, exportFormat, options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Saves the document in PDF or XPS format.

TypeScript
Copy
exportAsFixedFormat(outputFileName: string, exportFormat: "Pdf" | "Xps", options?: Word.DocumentExportAsFixedFormatOptions): void;
Parameters
outputFileName

string

The name of the output file.

exportFormat

"Pdf" | "Xps"

The export format.

options
Word.DocumentExportAsFixedFormatOptions

Optional. Configuration options for the export operation.

Returns

void

Remarks

API set: WordApi BETA (PREVIEW ONLY)

exportAsFixedFormat2(outputFileName, exportFormat, options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Saves the document in PDF or XPS format.

TypeScript
Copy
exportAsFixedFormat2(outputFileName: string, exportFormat: Word.ExportFormat, options?: Word.DocumentExportAsFixedFormat2Options): void;
Parameters
outputFileName

string

The output file name.

exportFormat
Word.ExportFormat

The format to export (PDF/XPS).

options
Word.DocumentExportAsFixedFormat2Options

Optional. Configuration options for the export operation.

Returns

void

Remarks

API set: WordApi BETA (PREVIEW ONLY)

exportAsFixedFormat2(outputFileName, exportFormat, options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Saves the document in PDF or XPS format.

TypeScript
Copy
exportAsFixedFormat2(outputFileName: string, exportFormat: "Pdf" | "Xps", options?: Word.DocumentExportAsFixedFormat2Options): void;
Parameters
outputFileName

string

The output file name.

exportFormat

"Pdf" | "Xps"

The format to export (PDF/XPS).

options
Word.DocumentExportAsFixedFormat2Options

Optional. Configuration options for the export operation.

Returns

void

Remarks

API set: WordApi BETA (PREVIEW ONLY)

exportAsFixedFormat3(outputFileName, exportFormat, options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Saves the document in PDF or XPS format with improved tagging.

TypeScript
Copy
exportAsFixedFormat3(outputFileName: string, exportFormat: Word.ExportFormat, options?: Word.DocumentExportAsFixedFormat3Options): void;
Parameters
outputFileName

string

The output file name.

exportFormat
Word.ExportFormat

The format to export (PDF/XPS).

options
Word.DocumentExportAsFixedFormat3Options

Optional. Configuration options for the export operation.

Returns

void

Remarks

API set: WordApi BETA (PREVIEW ONLY)

exportAsFixedFormat3(outputFileName, exportFormat, options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Saves the document in PDF or XPS format with improved tagging.

TypeScript
Copy
exportAsFixedFormat3(outputFileName: string, exportFormat: "Pdf" | "Xps", options?: Word.DocumentExportAsFixedFormat3Options): void;
Parameters
outputFileName

string

The output file name.

exportFormat

"Pdf" | "Xps"

The format to export (PDF/XPS).

options
Word.DocumentExportAsFixedFormat3Options

Optional. Configuration options for the export operation.

Returns

void

Remarks

API set: WordApi BETA (PREVIEW ONLY)

fitToPages()

Decreases the font size of text just enough so that the document page count drops by one.

TypeScript
Copy
fitToPages(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

followHyperlink(options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Displays a cached document, if it has already been downloaded. Otherwise, this method resolves the hyperlink, downloads the target document, and displays the document in the appropriate application.

TypeScript
Copy
followHyperlink(options?: Word.DocumentFollowHyperlinkOptions): void;
Parameters
options
Word.DocumentFollowHyperlinkOptions

Optional. Configuration options for following the hyperlink.

Returns

void

Remarks

API set: WordApi BETA (PREVIEW ONLY)

freezeLayout()

Fixes the layout of the document in Web view.

TypeScript
Copy
freezeLayout(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

getAnnotationById(id)

Gets the annotation by ID. Throws an ItemNotFound error if annotation isn't found.

TypeScript
Copy
getAnnotationById(id: string): Word.Annotation;
Parameters
id

string

The ID of the annotation to get.

Returns
Word.Annotation
Remarks

API set: WordApi 1.7

getBookmarkRange(name)

Gets a bookmark's range. Throws an ItemNotFound error if the bookmark doesn't exist.

TypeScript
Copy
getBookmarkRange(name: string): Word.Range;
Parameters
name

string

The case-insensitive bookmark name.

Returns
Word.Range
Remarks

API set: WordApi 1.4

getBookmarkRangeOrNullObject(name)

Gets a bookmark's range. If the bookmark doesn't exist, then this method will return an object with its isNullObject property set to true. For further information, see *OrNullObject methods and properties.

TypeScript
Copy
getBookmarkRangeOrNullObject(name: string): Word.Range;
Parameters
name

string

The case-insensitive bookmark name.

Returns
Word.Range
Remarks

API set: WordApi 1.4

getContentControls(options)

Gets the currently supported content controls in the document.

TypeScript
Copy
getContentControls(options?: Word.ContentControlOptions): Word.ContentControlCollection;
Parameters
options
Word.ContentControlOptions

Optional. Options that define which content controls are returned.

Returns
Word.ContentControlCollection
Remarks

API set: WordApi 1.5

Important: If specific types are provided in the options parameter, only content controls of supported types are returned. Be aware that an exception will be thrown on using methods of a generic Word.ContentControl that aren't relevant for the specific type. With time, additional types of content controls may be supported. Therefore, your add-in should request and handle specific types of content controls.

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/10-content-controls/insert-and-change-checkbox-content-control.yaml

// Toggles the isChecked property on all checkbox content controls.
await Word.run(async (context) => {
  let contentControls = context.document.getContentControls({
    types: [Word.ContentControlType.checkBox]
  });
  contentControls.load("items");

  await context.sync();

  const length = contentControls.items.length;
  console.log(`Number of checkbox content controls: ${length}`);

  if (length <= 0) {
    return;
  }

  const checkboxContentControls = [];
  for (let i = 0; i < length; i++) {
    let contentControl = contentControls.items[i];
    contentControl.load("id,checkboxContentControl/isChecked");
    checkboxContentControls.push(contentControl);
  }

  await context.sync();

  console.log("isChecked state before:");
  const updatedCheckboxContentControls = [];
  for (let i = 0; i < checkboxContentControls.length; i++) {
    const currentCheckboxContentControl = checkboxContentControls[i];
    const isCheckedBefore = currentCheckboxContentControl.checkboxContentControl.isChecked;
    console.log(`id: ${currentCheckboxContentControl.id} ... isChecked: ${isCheckedBefore}`);

    currentCheckboxContentControl.checkboxContentControl.isChecked = !isCheckedBefore;
    currentCheckboxContentControl.load("id,checkboxContentControl/isChecked");
    updatedCheckboxContentControls.push(currentCheckboxContentControl);
  }

  await context.sync();

  console.log("isChecked state after:");
  for (let i = 0; i < updatedCheckboxContentControls.length; i++) {
    const currentCheckboxContentControl = updatedCheckboxContentControls[i];
    console.log(
      `id: ${currentCheckboxContentControl.id} ... isChecked: ${currentCheckboxContentControl.checkboxContentControl.isChecked}`
    );
  }
});

getCrossReferenceItems(referenceType)

Returns an array of items that can be cross-referenced based on the specified cross-reference type.

TypeScript
Copy
getCrossReferenceItems(referenceType: Word.ReferenceType): OfficeExtension.ClientResult<string[]>;
Parameters
referenceType
Word.ReferenceType

The type of reference.

Returns

OfficeExtension.ClientResult<string[]>

Remarks

API set: WordApiDesktop 1.4

getCrossReferenceItems(referenceType)

Returns an array of items that can be cross-referenced based on the specified cross-reference type.

TypeScript
Copy
getCrossReferenceItems(referenceType: "NumberedItem" | "Heading" | "Bookmark" | "Footnote" | "Endnote"): OfficeExtension.ClientResult<string[]>;
Parameters
referenceType

"NumberedItem" | "Heading" | "Bookmark" | "Footnote" | "Endnote"

The type of reference.

Returns

OfficeExtension.ClientResult<string[]>

Remarks

API set: WordApiDesktop 1.4

getEndnoteBody()

Gets the document's endnotes in a single body.

TypeScript
Copy
getEndnoteBody(): Word.Body;
Returns
Word.Body
Remarks

API set: WordApi 1.5

getFootnoteBody()

Gets the document's footnotes in a single body.

TypeScript
Copy
getFootnoteBody(): Word.Body;
Returns
Word.Body
Remarks

API set: WordApi 1.5

getParagraphByUniqueLocalId(id)

Gets the paragraph by its unique local ID. Throws an ItemNotFound error if the collection is empty.

TypeScript
Copy
getParagraphByUniqueLocalId(id: string): Word.Paragraph;
Parameters
id

string

Unique local ID in standard 8-4-4-4-12 GUID format without curly braces. Note that the ID differs across sessions and coauthors.

Returns
Word.Paragraph
Remarks

API set: WordApi 1.6

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/onadded-event.yaml

await Word.run(async (context) => {
  const paragraphId = (document.getElementById("paragraph-id") as HTMLInputElement).value;
  const paragraph: Word.Paragraph = context.document.getParagraphByUniqueLocalId(paragraphId);
  paragraph.load();
  await paragraph.context.sync();

  console.log(paragraph);
});

getRange(options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Returns a Range object by using the specified starting and ending character positions.

TypeScript
Copy
getRange(options?: Word.DocumentRangeOptions): Word.Range;
Parameters
options
Word.DocumentRangeOptions

Optional. Configuration options for specifying the range parameters.

Returns
Word.Range
Remarks

API set: WordApi BETA (PREVIEW ONLY)

getSelection()

Gets the current selection of the document. Multiple selections aren't supported.

TypeScript
Copy
getSelection(): Word.Range;
Returns
Word.Range
Remarks

API set: WordApi 1.1

Examples
TypeScript
Copy
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
    
    const textSample = 'This is an example of the insert text method. This is a method ' + 
        'which allows users to insert text into a selection. It can insert text into a ' +
        'relative location or it can overwrite the current selection. Since the ' +
        'getSelection method returns a range object, look up the range object documentation ' +
        'for everything you can do with a selection.';
    
    // Create a range proxy object for the current selection.
    const range = context.document.getSelection();
    
    // Queue a command to insert text at the end of the selection.
    range.insertText(textSample, Word.InsertLocation.end);
    
    // Synchronize the document state by executing the queued commands, 
    // and return a promise to indicate task completion.
    await context.sync();
    console.log('Inserted the text at the end of the selection.');
});  

getStyles()

Gets a StyleCollection object that represents the whole style set of the document.

TypeScript
Copy
getStyles(): Word.StyleCollection;
Returns
Word.StyleCollection
Remarks

API set: WordApi 1.5

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-styles.yaml

// Gets the number of available styles stored with the document.
await Word.run(async (context) => {
  const styles: Word.StyleCollection = context.document.getStyles();
  const count = styles.getCount();
  await context.sync();

  console.log(`Number of styles: ${count.value}`);
});

goTo(options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Returns a Range object that represents the start position of the specified item, such as a page, bookmark, or field.

TypeScript
Copy
goTo(options?: Word.GoToOptions): Word.Range;
Parameters
options
Word.GoToOptions

Optional. Configuration options for specifying the goTo parameters.

Returns
Word.Range
Remarks

API set: WordApi BETA (PREVIEW ONLY)

importStylesFromJson(stylesJson, importedStylesConflictBehavior)

Import styles from a JSON-formatted string.

TypeScript
Copy
importStylesFromJson(stylesJson: string, importedStylesConflictBehavior?: Word.ImportedStylesConflictBehavior): OfficeExtension.ClientResult<string[]>;
Parameters
stylesJson

string

A JSON-formatted string representing the styles.

importedStylesConflictBehavior
Word.ImportedStylesConflictBehavior

Optional. Specifies how to handle any imported styles with the same name as existing styles in the current document. The default value is ignore.

Returns

OfficeExtension.ClientResult<string[]>

Remarks

API set: WordApi 1.6

Note: The importedStylesConflictBehavior parameter was introduced in WordApiDesktop 1.1.

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/40-tables/manage-custom-style.yaml

// Imports styles from JSON.
await Word.run(async (context) => {
  const str =
    '{"styles":[{"baseStyle":"Default Paragraph Font","builtIn":false,"inUse":true,"linked":false,"nameLocal":"NewCharStyle","priority":2,"quickStyle":true,"type":"Character","unhideWhenUsed":false,"visibility":false,"paragraphFormat":null,"font":{"name":"DengXian Light","size":16.0,"bold":true,"italic":false,"color":"#F1A983","underline":"None","subscript":false,"superscript":true,"strikeThrough":true,"doubleStrikeThrough":false,"highlightColor":null,"hidden":false},"shading":{"backgroundPatternColor":"#FF0000"}},{"baseStyle":"Normal","builtIn":false,"inUse":true,"linked":false,"nextParagraphStyle":"NewParaStyle","nameLocal":"NewParaStyle","priority":1,"quickStyle":true,"type":"Paragraph","unhideWhenUsed":false,"visibility":false,"paragraphFormat":{"alignment":"Centered","firstLineIndent":0.0,"keepTogether":false,"keepWithNext":false,"leftIndent":72.0,"lineSpacing":18.0,"lineUnitAfter":0.0,"lineUnitBefore":0.0,"mirrorIndents":false,"outlineLevel":"OutlineLevelBodyText","rightIndent":72.0,"spaceAfter":30.0,"spaceBefore":30.0,"widowControl":true},"font":{"name":"DengXian","size":14.0,"bold":true,"italic":true,"color":"#8DD873","underline":"Single","subscript":false,"superscript":false,"strikeThrough":false,"doubleStrikeThrough":true,"highlightColor":null,"hidden":false},"shading":{"backgroundPatternColor":"#00FF00"}},{"baseStyle":"Table Normal","builtIn":false,"inUse":true,"linked":false,"nextParagraphStyle":"NewTableStyle","nameLocal":"NewTableStyle","priority":100,"type":"Table","unhideWhenUsed":false,"visibility":false,"paragraphFormat":{"alignment":"Left","firstLineIndent":0.0,"keepTogether":false,"keepWithNext":false,"leftIndent":0.0,"lineSpacing":12.0,"lineUnitAfter":0.0,"lineUnitBefore":0.0,"mirrorIndents":false,"outlineLevel":"OutlineLevelBodyText","rightIndent":0.0,"spaceAfter":0.0,"spaceBefore":0.0,"widowControl":true},"font":{"name":"DengXian","size":20.0,"bold":false,"italic":true,"color":"#D86DCB","underline":"None","subscript":false,"superscript":false,"strikeThrough":false,"doubleStrikeThrough":false,"highlightColor":null,"hidden":false},"tableStyle":{"allowBreakAcrossPage":true,"alignment":"Left","bottomCellMargin":0.0,"leftCellMargin":0.08,"rightCellMargin":0.08,"topCellMargin":0.0,"cellSpacing":0.0},"shading":{"backgroundPatternColor":"#60CAF3"}}]}';
  const styles = context.document.importStylesFromJson(str);

  // If you'd like to set how conflicting styles are handled, use the importedStylesConflictBehavior parameter that was introduced in the Desktop 1.1 requirement set. "Ignore" is the default.
  ////const styles = context.document.importStylesFromJson(str, Word.ImportedStylesConflictBehavior.Ignore);

  await context.sync();
  console.log("Styles imported from JSON:", styles);
});

importStylesFromJson(stylesJson, importedStylesConflictBehavior)

Import styles from a JSON-formatted string.

TypeScript
Copy
importStylesFromJson(stylesJson: string, importedStylesConflictBehavior?: "Ignore" | "Overwrite" | "CreateNew"): OfficeExtension.ClientResult<string[]>;
Parameters
stylesJson

string

A JSON-formatted string representing the styles.

importedStylesConflictBehavior

"Ignore" | "Overwrite" | "CreateNew"

Optional. Specifies how to handle any imported styles with the same name as existing styles in the current document. The default value is ignore.

Returns

OfficeExtension.ClientResult<string[]>

Remarks

API set: WordApi 1.6

Note: The importedStylesConflictBehavior parameter was introduced in WordApiDesktop 1.1.

insertFileFromBase64(base64File, insertLocation, insertFileOptions)

Inserts a document into the target document at a specific location with additional properties. Headers, footers, watermarks, and other section properties are copied by default.

TypeScript
Copy
insertFileFromBase64(base64File: string, insertLocation: Word.InsertLocation.replace | Word.InsertLocation.start | Word.InsertLocation.end | "Replace" | "Start" | "End", insertFileOptions?: Word.InsertFileOptions): Word.SectionCollection;
Parameters
base64File

string

The Base64-encoded content of a .docx file.

insertLocation

replace | start | end | "Replace" | "Start" | "End"

The value must be replace, start, or end.

insertFileOptions
Word.InsertFileOptions

Optional. The additional properties that should be imported to the destination document.

Returns
Word.SectionCollection
Remarks

API set: WordApi 1.5

Insertion isn't supported if the document being inserted contains an ActiveX control (likely in a form field). Consider replacing such a form field with a content control or other option appropriate for your scenario.

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/insert-external-document.yaml

// Inserts content (applying selected settings) from another document passed in as a Base64-encoded string.
await Word.run(async (context) => {
  // Use the Base64-encoded string representation of the selected .docx file.
  context.document.insertFileFromBase64(externalDocument, "Replace", {
    importTheme: true,
    importStyles: true,
    importParagraphSpacing: true,
    importPageColor: true,
    importChangeTrackingMode: true,
    importCustomProperties: true,
    importCustomXmlParts: true,
    importDifferentOddEvenPages: true
  });
  await context.sync();
});

load(options)

Queues up a command to load the specified properties of the object. You must call context.sync() before reading the properties.

TypeScript
Copy
load(options?: Word.Interfaces.DocumentLoadOptions): Word.Document;
Parameters
options
Word.Interfaces.DocumentLoadOptions

Provides options for which properties of the object to load.

Returns
Word.Document
Examples
TypeScript
Copy
// Run a batch operation against the Word object model.
await Word.run(async (context) => {
    
    // Create a proxy object for the document.
    const thisDocument = context.document;
    
    // Queue a command to load content control properties.
    thisDocument.load('contentControls/id, contentControls/text, contentControls/tag');
    
    // Synchronize the document state by executing the queued commands, 
    // and return a promise to indicate task completion.
    await context.sync();
    if (thisDocument.contentControls.items.length !== 0) {
        for (let i = 0; i < thisDocument.contentControls.items.length; i++) {
            console.log(thisDocument.contentControls.items[i].id);
            console.log(thisDocument.contentControls.items[i].text);
            console.log(thisDocument.contentControls.items[i].tag);
        }
    } else {
        console.log('No content controls in this document.');
    }
});

load(propertyNames)

Queues up a command to load the specified properties of the object. You must call context.sync() before reading the properties.

TypeScript
Copy
load(propertyNames?: string | string[]): Word.Document;
Parameters
propertyNames

string | string[]

A comma-delimited string or an array of strings that specify the properties to load.

Returns
Word.Document
load(propertyNamesAndPaths)

Queues up a command to load the specified properties of the object. You must call context.sync() before reading the properties.

TypeScript
Copy
load(propertyNamesAndPaths?: {
            select?: string;
            expand?: string;
        }): Word.Document;
Parameters
propertyNamesAndPaths

{ select?: string; expand?: string; }

propertyNamesAndPaths.select is a comma-delimited string that specifies the properties to load, and propertyNamesAndPaths.expand is a comma-delimited string that specifies the navigation properties to load.

Returns
Word.Document
lockServerFile()

Locks the file on the server preventing anyone else from editing it.

TypeScript
Copy
lockServerFile(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

makeCompatibilityDefault()

Sets the compatibility options.

TypeScript
Copy
makeCompatibilityDefault(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

manualHyphenation()

Initiates manual hyphenation of a document, one line at a time.

TypeScript
Copy
manualHyphenation(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.3

merge(fileName, options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Merges the changes marked with revision marks from one document to another.

TypeScript
Copy
merge(fileName: string, options?: Word.DocumentMergeOptions): void;
Parameters
fileName

string

The name of the file to merge.

options
Word.DocumentMergeOptions

Optional. Configuration options for the merge operation.

Returns

void

Remarks

API set: WordApi BETA (PREVIEW ONLY)

post()

Posts the document to a public folder in Microsoft Exchange.

TypeScript
Copy
post(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

presentIt()

Opens PowerPoint with the Word document loaded.

TypeScript
Copy
presentIt(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

printOut(options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Prints all or part of the document.

TypeScript
Copy
printOut(options?: Word.DocumentPrintOutOptions): void;
Parameters
options
Word.DocumentPrintOutOptions

Optional. Configuration options for the print operation.

Returns

void

Remarks

API set: WordApi BETA (PREVIEW ONLY)

printPreview()

Switches the view to print preview.

TypeScript
Copy
printPreview(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

protect(type, options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Protects the document from unauthorized changes.

TypeScript
Copy
protect(type: Word.ProtectionType, options?: Word.DocumentProtectOptions): void;
Parameters
type
Word.ProtectionType

The type of protection.

options
Word.DocumentProtectOptions

Optional. Configuration options for document protection.

Returns

void

Remarks

API set: WordApi BETA (PREVIEW ONLY)

protect(type, options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Protects the document from unauthorized changes.

TypeScript
Copy
protect(type: "NoProtection" | "AllowOnlyRevisions" | "AllowOnlyComments" | "AllowOnlyFormFields" | "AllowOnlyReading", options?: Word.DocumentProtectOptions): void;
Parameters
type

"NoProtection" | "AllowOnlyRevisions" | "AllowOnlyComments" | "AllowOnlyFormFields" | "AllowOnlyReading"

The type of protection.

options
Word.DocumentProtectOptions

Optional. Configuration options for document protection.

Returns

void

Remarks

API set: WordApi BETA (PREVIEW ONLY)

redo(times)

Redoes the last action that was undone (reverses the undo method).

TypeScript
Copy
redo(times?: number): OfficeExtension.ClientResult<boolean>;
Parameters
times

number

Optional. The number of actions to redo.

Returns

OfficeExtension.ClientResult<boolean>

true if the actions were redone successfully; otherwise, false.

Remarks

API set: WordApiDesktop 1.4

rejectAllRevisions()

Rejects all tracked changes in the document.

TypeScript
Copy
rejectAllRevisions(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

rejectAllRevisionsShown()

Rejects all revisions in the document that are displayed on the screen.

TypeScript
Copy
rejectAllRevisionsShown(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

reload()

Reloads a cached document by resolving the hyperlink to the document and downloading it.

TypeScript
Copy
reload(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

reloadAs(encoding)

Reloads the document based on an HTML document, using the document encoding.

TypeScript
Copy
reloadAs(encoding: Word.DocumentEncoding): void;
Parameters
encoding
Word.DocumentEncoding

The encoding to use.

Returns

void

Remarks

API set: WordApiDesktop 1.4

reloadAs(encoding)

Reloads the document based on an HTML document, using the document encoding.

TypeScript
Copy
reloadAs(encoding: "Thai" | "JapaneseShiftJis" | "SimplifiedChineseGbk" | "Korean" | "TraditionalChineseBig5" | "UnicodeLittleEndian" | "UnicodeBigEndian" | "CentralEuropean" | "Cyrillic" | "Western" | "Greek" | "Turkish" | "Hebrew" | "Arabic" | "Baltic" | "Vietnamese" | "AutoDetect" | "JapaneseAutoDetect" | "SimplifiedChineseAutoDetect" | "KoreanAutoDetect" | "TraditionalChineseAutoDetect" | "CyrillicAutoDetect" | "GreekAutoDetect" | "ArabicAutoDetect" | "Iso88591Latin1" | "Iso88592CentralEurope" | "Iso88593Latin3" | "Iso88594Baltic" | "Iso88595Cyrillic" | "Iso88596Arabic" | "Iso88597Greek" | "Iso88598Hebrew" | "Iso88599Turkish" | "Iso885915Latin9" | "Iso88598HebrewLogical" | "Iso2022JpNoHalfwidthKatakana" | "Iso2022JpJisX02021984" | "Iso2022JpJisX02011989" | "Iso2022Kr" | "Iso2022CnTraditionalChinese" | "Iso2022CnSimplifiedChinese" | "MacRoman" | "MacJapanese" | "MacTraditionalChineseBig5" | "MacKorean" | "MacArabic" | "MacHebrew" | "MacGreek1" | "MacCyrillic" | "MacSimplifiedChineseGb2312" | "MacRomania" | "MacUkraine" | "MacLatin2" | "MacIcelandic" | "MacTurkish" | "MacCroatia" | "EbcdicUsCanada" | "EbcdicInternational" | "EbcdicMultilingualRoeceLatin2" | "EbcdicGreekModern" | "EbcdicTurkishLatin5" | "EbcdicGermany" | "EbcdicDenmarkNorway" | "EbcdicFinlandSweden" | "EbcdicItaly" | "EbcdicLatinAmericaSpain" | "EbcdicUnitedKingdom" | "EbcdicJapaneseKatakanaExtended" | "EbcdicFrance" | "EbcdicArabic" | "EbcdicGreek" | "EbcdicHebrew" | "EbcdicKoreanExtended" | "EbcdicThai" | "EbcdicIcelandic" | "EbcdicTurkish" | "EbcdicRussian" | "EbcdicSerbianBulgarian" | "EbcdicJapaneseKatakanaExtendedAndJapanese" | "EbcdicUsCanadaAndJapanese" | "EbcdicKoreanExtendedAndKorean" | "EbcdicSimplifiedChineseExtendedAndSimplifiedChinese" | "EbcdicUsCanadaAndTraditionalChinese" | "EbcdicJapaneseLatinExtendedAndJapanese" | "OemUnitedStates" | "OemGreek437G" | "OemBaltic" | "OemMultilingualLatinI" | "OemMultilingualLatinIi" | "OemCyrillic" | "OemTurkish" | "OemPortuguese" | "OemIcelandic" | "OemHebrew" | "OemCanadianFrench" | "OemArabic" | "OemNordic" | "OemCyrillicIi" | "OemModernGreek" | "EucJapanese" | "EucChineseSimplifiedChinese" | "EucKorean" | "EucTaiwaneseTraditionalChinese" | "IsciiDevanagari" | "IsciiBengali" | "IsciiTamil" | "IsciiTelugu" | "IsciiAssamese" | "IsciiOriya" | "IsciiKannada" | "IsciiMalayalam" | "IsciiGujarati" | "IsciiPunjabi" | "ArabicAsmo" | "ArabicTransparentAsmo" | "KoreanJohab" | "TaiwanCns" | "TaiwanTca" | "TaiwanEten" | "TaiwanIbm5550" | "TaiwanTeleText" | "TaiwanWang" | "Ia5Irv" | "Ia5German" | "Ia5Swedish" | "Ia5Norwegian" | "UsaAscii" | "T61" | "Iso6937NonSpacingAccent" | "Koi8R" | "ExtAlphaLowercase" | "Koi8U" | "Europa3" | "HzGbSimplifiedChinese" | "SimplifiedChineseGb18030" | "Utf7" | "Utf8"): void;
Parameters
encoding

"Thai" | "JapaneseShiftJis" | "SimplifiedChineseGbk" | "Korean" | "TraditionalChineseBig5" | "UnicodeLittleEndian" | "UnicodeBigEndian" | "CentralEuropean" | "Cyrillic" | "Western" | "Greek" | "Turkish" | "Hebrew" | "Arabic" | "Baltic" | "Vietnamese" | "AutoDetect" | "JapaneseAutoDetect" | "SimplifiedChineseAutoDetect" | "KoreanAutoDetect" | "TraditionalChineseAutoDetect" | "CyrillicAutoDetect" | "GreekAutoDetect" | "ArabicAutoDetect" | "Iso88591Latin1" | "Iso88592CentralEurope" | "Iso88593Latin3" | "Iso88594Baltic" | "Iso88595Cyrillic" | "Iso88596Arabic" | "Iso88597Greek" | "Iso88598Hebrew" | "Iso88599Turkish" | "Iso885915Latin9" | "Iso88598HebrewLogical" | "Iso2022JpNoHalfwidthKatakana" | "Iso2022JpJisX02021984" | "Iso2022JpJisX02011989" | "Iso2022Kr" | "Iso2022CnTraditionalChinese" | "Iso2022CnSimplifiedChinese" | "MacRoman" | "MacJapanese" | "MacTraditionalChineseBig5" | "MacKorean" | "MacArabic" | "MacHebrew" | "MacGreek1" | "MacCyrillic" | "MacSimplifiedChineseGb2312" | "MacRomania" | "MacUkraine" | "MacLatin2" | "MacIcelandic" | "MacTurkish" | "MacCroatia" | "EbcdicUsCanada" | "EbcdicInternational" | "EbcdicMultilingualRoeceLatin2" | "EbcdicGreekModern" | "EbcdicTurkishLatin5" | "EbcdicGermany" | "EbcdicDenmarkNorway" | "EbcdicFinlandSweden" | "EbcdicItaly" | "EbcdicLatinAmericaSpain" | "EbcdicUnitedKingdom" | "EbcdicJapaneseKatakanaExtended" | "EbcdicFrance" | "EbcdicArabic" | "EbcdicGreek" | "EbcdicHebrew" | "EbcdicKoreanExtended" | "EbcdicThai" | "EbcdicIcelandic" | "EbcdicTurkish" | "EbcdicRussian" | "EbcdicSerbianBulgarian" | "EbcdicJapaneseKatakanaExtendedAndJapanese" | "EbcdicUsCanadaAndJapanese" | "EbcdicKoreanExtendedAndKorean" | "EbcdicSimplifiedChineseExtendedAndSimplifiedChinese" | "EbcdicUsCanadaAndTraditionalChinese" | "EbcdicJapaneseLatinExtendedAndJapanese" | "OemUnitedStates" | "OemGreek437G" | "OemBaltic" | "OemMultilingualLatinI" | "OemMultilingualLatinIi" | "OemCyrillic" | "OemTurkish" | "OemPortuguese" | "OemIcelandic" | "OemHebrew" | "OemCanadianFrench" | "OemArabic" | "OemNordic" | "OemCyrillicIi" | "OemModernGreek" | "EucJapanese" | "EucChineseSimplifiedChinese" | "EucKorean" | "EucTaiwaneseTraditionalChinese" | "IsciiDevanagari" | "IsciiBengali" | "IsciiTamil" | "IsciiTelugu" | "IsciiAssamese" | "IsciiOriya" | "IsciiKannada" | "IsciiMalayalam" | "IsciiGujarati" | "IsciiPunjabi" | "ArabicAsmo" | "ArabicTransparentAsmo" | "KoreanJohab" | "TaiwanCns" | "TaiwanTca" | "TaiwanEten" | "TaiwanIbm5550" | "TaiwanTeleText" | "TaiwanWang" | "Ia5Irv" | "Ia5German" | "Ia5Swedish" | "Ia5Norwegian" | "UsaAscii" | "T61" | "Iso6937NonSpacingAccent" | "Koi8R" | "ExtAlphaLowercase" | "Koi8U" | "Europa3" | "HzGbSimplifiedChinese" | "SimplifiedChineseGb18030" | "Utf7" | "Utf8"

The encoding to use.

Returns

void

Remarks

API set: WordApiDesktop 1.4

removeDocumentInformation(removeDocInfoType)

Removes sensitive information, properties, comments, and other metadata from the document.

TypeScript
Copy
removeDocumentInformation(removeDocInfoType: Word.RemoveDocInfoType): void;
Parameters
removeDocInfoType
Word.RemoveDocInfoType

The type of document info to remove.

Returns

void

Remarks

API set: WordApiDesktop 1.4

removeDocumentInformation(removeDocInfoType)

Removes sensitive information, properties, comments, and other metadata from the document.

TypeScript
Copy
removeDocumentInformation(removeDocInfoType: "Comments" | "Revisions" | "Versions" | "RemovePersonalInformation" | "EmailHeader" | "RoutingSlip" | "SendForReview" | "DocumentProperties" | "Template" | "DocumentWorkspace" | "InkAnnotations" | "DocumentServerProperties" | "DocumentManagementPolicy" | "ContentType" | "TaskpaneWebExtensions" | "AtMentions" | "DocumentTasks" | "DocumentIntelligence" | "CommentReactions" | "All"): void;
Parameters
removeDocInfoType

"Comments" | "Revisions" | "Versions" | "RemovePersonalInformation" | "EmailHeader" | "RoutingSlip" | "SendForReview" | "DocumentProperties" | "Template" | "DocumentWorkspace" | "InkAnnotations" | "DocumentServerProperties" | "DocumentManagementPolicy" | "ContentType" | "TaskpaneWebExtensions" | "AtMentions" | "DocumentTasks" | "DocumentIntelligence" | "CommentReactions" | "All"

The type of document info to remove.

Returns

void

Remarks

API set: WordApiDesktop 1.4

removeLockedStyles()

Purges the document of locked styles when formatting restrictions have been applied in the document.

TypeScript
Copy
removeLockedStyles(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

removeNumbers(numberType)

Removes numbers or bullets from the document.

TypeScript
Copy
removeNumbers(numberType?: Word.NumberType): void;
Parameters
numberType
Word.NumberType

Optional. The type of numbering to remove.

Returns

void

Remarks

API set: WordApiDesktop 1.4

removeNumbers(numberType)

Removes numbers or bullets from the document.

TypeScript
Copy
removeNumbers(numberType?: "Paragraph" | "ListNum" | "AllNumbers"): void;
Parameters
numberType

"Paragraph" | "ListNum" | "AllNumbers"

Optional. The type of numbering to remove.

Returns

void

Remarks

API set: WordApiDesktop 1.4

removeTheme()

Removes the active theme from the current document.

TypeScript
Copy
removeTheme(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

repaginate()

Repaginates the entire document.

TypeScript
Copy
repaginate(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

replyWithChanges(options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Sends an email message to the author of the document that has been sent out for review, notifying them that a reviewer has completed review of the document.

TypeScript
Copy
replyWithChanges(options?: Word.DocumentReplyWithChangesOptions): void;
Parameters
options
Word.DocumentReplyWithChangesOptions

Optional. Configuration options for replying with changes.

Returns

void

Remarks

API set: WordApi BETA (PREVIEW ONLY)

resetFormFields()

Clears all form fields in the document, preparing the form to be filled in again.

TypeScript
Copy
resetFormFields(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

returnToLastReadPosition()

Returns the document to the last saved reading position.

TypeScript
Copy
returnToLastReadPosition(): OfficeExtension.ClientResult<number>;
Returns

OfficeExtension.ClientResult<number>

Remarks

API set: WordApiDesktop 1.4

runAutoMacro(autoMacro)

Runs an auto macro that's stored in the document. If the specified auto macro doesn't exist, nothing happens.

TypeScript
Copy
runAutoMacro(autoMacro: Word.AutoMacro): void;
Parameters
autoMacro
Word.AutoMacro

The auto macro to run.

Returns

void

Remarks

API set: WordApiDesktop 1.4

runAutoMacro(autoMacro)

Runs an auto macro that's stored in the document. If the specified auto macro doesn't exist, nothing happens.

TypeScript
Copy
runAutoMacro(autoMacro: "StartWord" | "New" | "Open" | "Close" | "Exit" | "Sync"): void;
Parameters
autoMacro

"StartWord" | "New" | "Open" | "Close" | "Exit" | "Sync"

The auto macro to run.

Returns

void

Remarks

API set: WordApiDesktop 1.4

save(saveBehavior, fileName)

Saves the document.

TypeScript
Copy
save(saveBehavior?: Word.SaveBehavior, fileName?: string): void;
Parameters
saveBehavior
Word.SaveBehavior

Optional. The save behavior must be save or prompt. Default value is save.

fileName

string

Optional. The file name (exclude file extension). Only takes effect for a new document.

Returns

void

Remarks

API set: WordApi 1.1

Note: The saveBehavior and fileName parameters were introduced in WordApi 1.5.

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/save-close.yaml

// Saves the document with default behavior
// for current state of the document.
await Word.run(async (context) => {
  context.document.save();
  await context.sync();
});

save(saveBehavior, fileName)

Saves the document.

TypeScript
Copy
save(saveBehavior?: "Save" | "Prompt", fileName?: string): void;
Parameters
saveBehavior

"Save" | "Prompt"

Optional. The save behavior must be save or prompt. Default value is save.

fileName

string

Optional. The file name (exclude file extension). Only takes effect for a new document.

Returns

void

Remarks

API set: WordApi 1.1

Note: The saveBehavior and fileName parameters were introduced in WordApi 1.5.

saveAsQuickStyleSet(fileName)

Saves the group of quick styles currently in use.

TypeScript
Copy
saveAsQuickStyleSet(fileName: string): void;
Parameters
fileName

string

The name of the file to save.

Returns

void

Remarks

API set: WordApiDesktop 1.4

search(searchText, searchOptions)

Performs a search with the specified search options on the scope of the whole document. The search results are a collection of Range objects.

TypeScript
Copy
search(searchText: string, searchOptions?: Word.SearchOptions | {
            ignorePunct?: boolean;
            ignoreSpace?: boolean;
            matchCase?: boolean;
            matchPrefix?: boolean;
            matchSuffix?: boolean;
            matchWholeWord?: boolean;
            matchWildcards?: boolean;
        }): Word.RangeCollection;
Parameters
searchText

string

The text to search for.

searchOptions

Word.SearchOptions | { ignorePunct?: boolean; ignoreSpace?: boolean; matchCase?: boolean; matchPrefix?: boolean; matchSuffix?: boolean; matchWholeWord?: boolean; matchWildcards?: boolean; }

Optional. Options that define how the search is performed.

Returns
Word.RangeCollection
Remarks

API set: WordApi 1.7

select()

Selects the contents of the document.

TypeScript
Copy
select(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

selectContentControlsByTag(tag)

Returns all content controls with the specified tag.

TypeScript
Copy
selectContentControlsByTag(tag: string): Word.ContentControlCollection;
Parameters
tag

string

The tag value to filter content controls.

Returns
Word.ContentControlCollection
Remarks

API set: WordApiDesktop 1.4

selectContentControlsByTitle(title)

Returns a ContentControlCollection object that represents all the content controls in the document with the specified title.

TypeScript
Copy
selectContentControlsByTitle(title: string): Word.ContentControlCollection;
Parameters
title

string

The title of the content controls.

Returns
Word.ContentControlCollection
Remarks

API set: WordApiDesktop 1.4

selectLinkedControls(node)

Returns a ContentControlCollection object that represents all content controls in the document that are linked to the specific custom XML node.

TypeScript
Copy
selectLinkedControls(node: Word.CustomXmlNode): Word.ContentControlCollection;
Parameters
node
Word.CustomXmlNode

The custom XML node.

Returns
Word.ContentControlCollection
Remarks

API set: WordApiDesktop 1.4

selectNodes(xPath, options)

Returns an XmlNodeCollection object that represents all the nodes that match the XPath parameter in the order in which they appear in the document.

TypeScript
Copy
selectNodes(xPath: string, options?: Word.SelectNodesOptions): Word.XmlNodeCollection;
Parameters
xPath

string

The XPath expression.

options
Word.SelectNodesOptions

Optional. Configuration options for the nodes selection.

Returns
Word.XmlNodeCollection
Remarks

API set: WordApiDesktop 1.4

selectSingleNode(xPath, options)

Returns an XmlNode object that represents the first node that matches the XPath parameter in the document.

TypeScript
Copy
selectSingleNode(xPath: string, options?: Word.SelectSingleNodeOptions): Word.XmlNode;
Parameters
xPath

string

The XPath expression.

options
Word.SelectSingleNodeOptions

Optional. Configuration options for the node selection.

Returns
Word.XmlNode
Remarks

API set: WordApiDesktop 1.4

selectUnlinkedControls(stream)

Returns a ContentControlCollection object that represents all content controls in the document that are not linked to an XML node.

TypeScript
Copy
selectUnlinkedControls(stream?: Word.CustomXmlPart): Word.ContentControlCollection;
Parameters
stream
Word.CustomXmlPart

Optional. The custom XML part.

Returns
Word.ContentControlCollection
Remarks

API set: WordApiDesktop 1.4

sendFax(address, subject)

Sends the document as a fax, without any user interaction.

TypeScript
Copy
sendFax(address: string, subject?: string): void;
Parameters
address

string

The fax address.

subject

string

Optional. The subject of the fax.

Returns

void

Remarks

API set: WordApiDesktop 1.4

sendFaxOverInternet(options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Sends the document to a fax service provider, who faxes the document to one or more specified recipients.

TypeScript
Copy
sendFaxOverInternet(options?: Word.DocumentSendFaxOverInternetOptions): void;
Parameters
options
Word.DocumentSendFaxOverInternetOptions

Optional. Configuration options for sending the fax over the internet.

Returns

void

Remarks

API set: WordApi BETA (PREVIEW ONLY)

sendForReview(options)

 Note

This API is provided as a preview for developers and may change based on feedback that we receive. Do not use this API in a production environment.

Sends the document in an email message for review by the specified recipients.

TypeScript
Copy
sendForReview(options?: Word.DocumentSendForReviewOptions): void;
Parameters
options
Word.DocumentSendForReviewOptions

Optional. Configuration options for sending the document for review.

Returns

void

Remarks

API set: WordApi BETA (PREVIEW ONLY)

sendMail()

Opens a message window for sending the document through Microsoft Exchange.

TypeScript
Copy
sendMail(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

set(properties, options)

Sets multiple properties of an object at the same time. You can pass either a plain object with the appropriate properties, or another API object of the same type.

TypeScript
Copy
set(properties: Interfaces.DocumentUpdateData, options?: OfficeExtension.UpdateOptions): void;
Parameters
properties
Word.Interfaces.DocumentUpdateData

A JavaScript object with properties that are structured isomorphically to the properties of the object on which the method is called.

options
OfficeExtension.UpdateOptions

Provides an option to suppress errors if the properties object tries to set any read-only properties.

Returns

void

set(properties)

Sets multiple properties on the object at the same time, based on an existing loaded object.

TypeScript
Copy
set(properties: Word.Document): void;
Parameters
properties
Word.Document
Returns

void

setDefaultTableStyle(style, setInTemplate)

Specifies the table style to use for newly created tables in the document.

TypeScript
Copy
setDefaultTableStyle(style: string, setInTemplate: boolean): void;
Parameters
style

string

The style to apply.

setInTemplate

boolean

Whether to set the style in the template.

Returns

void

Remarks

API set: WordApiDesktop 1.4

setPasswordEncryptionOptions(passwordEncryptionProvider, passwordEncryptionAlgorithm, passwordEncryptionKeyLength, passwordEncryptFileProperties)

Sets the options Microsoft Word uses for encrypting documents with passwords.

TypeScript
Copy
setPasswordEncryptionOptions(passwordEncryptionProvider: string, passwordEncryptionAlgorithm: string, passwordEncryptionKeyLength: number, passwordEncryptFileProperties?: boolean): void;
Parameters
passwordEncryptionProvider

string

The encryption provider.

passwordEncryptionAlgorithm

string

The encryption algorithm.

passwordEncryptionKeyLength

number

The key length.

passwordEncryptFileProperties

boolean

Optional. Whether to encrypt file properties.

Returns

void

Remarks

API set: WordApiDesktop 1.4

toggleFormsDesign()

Switches form design mode on or off.

TypeScript
Copy
toggleFormsDesign(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

toJSON()

Overrides the JavaScript toJSON() method in order to provide more useful output when an API object is passed to JSON.stringify(). (JSON.stringify, in turn, calls the toJSON method of the object that's passed to it.) Whereas the original Word.Document object is an API object, the toJSON method returns a plain JavaScript object (typed as Word.Interfaces.DocumentData) that contains shallow copies of any loaded child properties from the original object.

TypeScript
Copy
toJSON(): Word.Interfaces.DocumentData;
Returns
Word.Interfaces.DocumentData
track()

Track the object for automatic adjustment based on surrounding changes in the document. This call is a shorthand for context.trackedObjects.add(thisObject). If you're using this object across .sync calls and outside the sequential execution of a ".run" batch, and get an "InvalidObjectPath" error when setting a property or invoking a method on the object, you need to add the object to the tracked object collection when the object was first created. If this object is part of a collection, you should also track the parent collection.

TypeScript
Copy
track(): Word.Document;
Returns
Word.Document
transformDocument(path, dataOnly)

Applies the specified Extensible Stylesheet Language Transformation (XSLT) file to this document and replaces the document with the results.

TypeScript
Copy
transformDocument(path: string, dataOnly?: boolean): void;
Parameters
path

string

The path to the XSLT file.

dataOnly

boolean

Optional. Whether to use data only.

Returns

void

Remarks

API set: WordApiDesktop 1.4

undo(times)

Undoes the last action or a sequence of actions, which are displayed in the Undo list.

TypeScript
Copy
undo(times?: number): OfficeExtension.ClientResult<boolean>;
Parameters
times

number

Optional. The number of actions to undo.

Returns

OfficeExtension.ClientResult<boolean>

true if the actions were undone successfully; otherwise, false.

Remarks

API set: WordApiDesktop 1.4

undoClear()

Clears the list of actions that can be undone in the document.

TypeScript
Copy
undoClear(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

unprotect(password)

Removes protection from the document.

TypeScript
Copy
unprotect(password?: string): void;
Parameters
password

string

Optional. The password to unprotect the document.

Returns

void

Remarks

API set: WordApiDesktop 1.4

untrack()

Release the memory associated with this object, if it has previously been tracked. This call is shorthand for context.trackedObjects.remove(thisObject). Having many tracked objects slows down the host application, so please remember to free any objects you add, once you're done using them. You'll need to call context.sync() before the memory release takes effect.

TypeScript
Copy
untrack(): Word.Document;
Returns
Word.Document
updateStyles()

Copies all styles from the attached template into the document, overwriting any existing styles in the document that have the same name.

TypeScript
Copy
updateStyles(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

viewCode()

Displays the code window for the selected Microsoft ActiveX control in the document.

TypeScript
Copy
viewCode(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

viewPropertyBrowser()

Displays the property window for the selected Microsoft ActiveX control in the document.

TypeScript
Copy
viewPropertyBrowser(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

webPagePreview()

Displays a preview of the current document as it would look if saved as a webpage.

TypeScript
Copy
webPagePreview(): void;
Returns

void

Remarks

API set: WordApiDesktop 1.4

Event Details
onAnnotationClicked

Occurs when the user clicks an annotation (or selects it using Alt+Down).

TypeScript
Copy
readonly onAnnotationClicked: OfficeExtension.EventHandlers<Word.AnnotationClickedEventArgs>;
Event Type

OfficeExtension.EventHandlers<Word.AnnotationClickedEventArgs>

Remarks

API set: WordApi 1.7

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-annotations.yaml

// Registers event handlers.
await Word.run(async (context) => {
  eventContexts[0] = context.document.onParagraphAdded.add(paragraphChanged);
  eventContexts[1] = context.document.onParagraphChanged.add(paragraphChanged);

  eventContexts[2] = context.document.onAnnotationClicked.add(onClickedHandler);
  eventContexts[3] = context.document.onAnnotationHovered.add(onHoveredHandler);
  eventContexts[4] = context.document.onAnnotationInserted.add(onInsertedHandler);
  eventContexts[5] = context.document.onAnnotationRemoved.add(onRemovedHandler);
  eventContexts[6] = context.document.onAnnotationPopupAction.add(onPopupActionHandler);

  await context.sync();

  console.log("Event handlers registered.");
});

...

async function onClickedHandler(args: Word.AnnotationClickedEventArgs) {
  await Word.run(async (context) => {
    const annotation: Word.Annotation = context.document.getAnnotationById(args.id);
    annotation.load("critiqueAnnotation");

    await context.sync();

    console.log(`AnnotationClicked: ID ${args.id}:`, annotation.critiqueAnnotation.critique);
  });
}

onAnnotationHovered

Occurs when the user hovers the cursor over an annotation.

TypeScript
Copy
readonly onAnnotationHovered: OfficeExtension.EventHandlers<Word.AnnotationHoveredEventArgs>;
Event Type

OfficeExtension.EventHandlers<Word.AnnotationHoveredEventArgs>

Remarks

API set: WordApi 1.7

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-annotations.yaml

// Registers event handlers.
await Word.run(async (context) => {
  eventContexts[0] = context.document.onParagraphAdded.add(paragraphChanged);
  eventContexts[1] = context.document.onParagraphChanged.add(paragraphChanged);

  eventContexts[2] = context.document.onAnnotationClicked.add(onClickedHandler);
  eventContexts[3] = context.document.onAnnotationHovered.add(onHoveredHandler);
  eventContexts[4] = context.document.onAnnotationInserted.add(onInsertedHandler);
  eventContexts[5] = context.document.onAnnotationRemoved.add(onRemovedHandler);
  eventContexts[6] = context.document.onAnnotationPopupAction.add(onPopupActionHandler);

  await context.sync();

  console.log("Event handlers registered.");
});

...

async function onHoveredHandler(args: Word.AnnotationHoveredEventArgs) {
  await Word.run(async (context) => {
    const annotation: Word.Annotation = context.document.getAnnotationById(args.id);
    annotation.load("critiqueAnnotation");

    await context.sync();

    console.log(`AnnotationHovered: ID ${args.id}:`, annotation.critiqueAnnotation.critique);
  });
}

onAnnotationInserted

Occurs when the user adds one or more annotations.

TypeScript
Copy
readonly onAnnotationInserted: OfficeExtension.EventHandlers<Word.AnnotationInsertedEventArgs>;
Event Type

OfficeExtension.EventHandlers<Word.AnnotationInsertedEventArgs>

Remarks

API set: WordApi 1.7

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-annotations.yaml

// Registers event handlers.
await Word.run(async (context) => {
  eventContexts[0] = context.document.onParagraphAdded.add(paragraphChanged);
  eventContexts[1] = context.document.onParagraphChanged.add(paragraphChanged);

  eventContexts[2] = context.document.onAnnotationClicked.add(onClickedHandler);
  eventContexts[3] = context.document.onAnnotationHovered.add(onHoveredHandler);
  eventContexts[4] = context.document.onAnnotationInserted.add(onInsertedHandler);
  eventContexts[5] = context.document.onAnnotationRemoved.add(onRemovedHandler);
  eventContexts[6] = context.document.onAnnotationPopupAction.add(onPopupActionHandler);

  await context.sync();

  console.log("Event handlers registered.");
});

...

async function onInsertedHandler(args: Word.AnnotationInsertedEventArgs) {
  await Word.run(async (context) => {
    const annotations = [];
    for (let i = 0; i < args.ids.length; i++) {
      let annotation: Word.Annotation = context.document.getAnnotationById(args.ids[i]);
      annotation.load("id,critiqueAnnotation");

      annotations.push(annotation);
    }

    await context.sync();

    for (let annotation of annotations) {
      console.log(`AnnotationInserted: ID ${annotation.id}:`, annotation.critiqueAnnotation.critique);
    }
  });
}

onAnnotationPopupAction

Occurs when the user performs an action in an annotation pop-up menu.

TypeScript
Copy
readonly onAnnotationPopupAction: OfficeExtension.EventHandlers<Word.AnnotationPopupActionEventArgs>;
Event Type

OfficeExtension.EventHandlers<Word.AnnotationPopupActionEventArgs>

Remarks

API set: WordApi 1.8

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-annotations.yaml

// Registers event handlers.
await Word.run(async (context) => {
  eventContexts[0] = context.document.onParagraphAdded.add(paragraphChanged);
  eventContexts[1] = context.document.onParagraphChanged.add(paragraphChanged);

  eventContexts[2] = context.document.onAnnotationClicked.add(onClickedHandler);
  eventContexts[3] = context.document.onAnnotationHovered.add(onHoveredHandler);
  eventContexts[4] = context.document.onAnnotationInserted.add(onInsertedHandler);
  eventContexts[5] = context.document.onAnnotationRemoved.add(onRemovedHandler);
  eventContexts[6] = context.document.onAnnotationPopupAction.add(onPopupActionHandler);

  await context.sync();

  console.log("Event handlers registered.");
});

...

async function onPopupActionHandler(args: Word.AnnotationPopupActionEventArgs) {
  await Word.run(async (context) => {
    let message = `AnnotationPopupAction: ID ${args.id} = `;
    if (args.action === "Accept") {
      message += `Accepted: ${args.critiqueSuggestion}`;
    } else {
      message += "Rejected";
    }

    console.log(message);
  });
}

onAnnotationRemoved

Occurs when the user deletes one or more annotations.

TypeScript
Copy
readonly onAnnotationRemoved: OfficeExtension.EventHandlers<Word.AnnotationRemovedEventArgs>;
Event Type

OfficeExtension.EventHandlers<Word.AnnotationRemovedEventArgs>

Remarks

API set: WordApi 1.7

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/50-document/manage-annotations.yaml

// Registers event handlers.
await Word.run(async (context) => {
  eventContexts[0] = context.document.onParagraphAdded.add(paragraphChanged);
  eventContexts[1] = context.document.onParagraphChanged.add(paragraphChanged);

  eventContexts[2] = context.document.onAnnotationClicked.add(onClickedHandler);
  eventContexts[3] = context.document.onAnnotationHovered.add(onHoveredHandler);
  eventContexts[4] = context.document.onAnnotationInserted.add(onInsertedHandler);
  eventContexts[5] = context.document.onAnnotationRemoved.add(onRemovedHandler);
  eventContexts[6] = context.document.onAnnotationPopupAction.add(onPopupActionHandler);

  await context.sync();

  console.log("Event handlers registered.");
});

...

async function onRemovedHandler(args: Word.AnnotationRemovedEventArgs) {
  await Word.run(async (context) => {
    for (let id of args.ids) {
      console.log(`AnnotationRemoved: ID ${id}`);
    }
  });
}

onContentControlAdded

Occurs when a content control is added. Run context.sync() in the handler to get the new content control's properties.

TypeScript
Copy
readonly onContentControlAdded: OfficeExtension.EventHandlers<Word.ContentControlAddedEventArgs>;
Event Type

OfficeExtension.EventHandlers<Word.ContentControlAddedEventArgs>

Remarks

API set: WordApi 1.5

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/10-content-controls/content-control-onadded-event.yaml

// Registers the onAdded event handler on the document.
await Word.run(async (context) => {
  eventContext = context.document.onContentControlAdded.add(contentControlAdded);
  await context.sync();

  console.log("Added event handler for when content controls are added.");
});

...

async function contentControlAdded(event: Word.ContentControlAddedEventArgs) {
  await Word.run(async (context) => {
    console.log(`${event.eventType} event detected. IDs of content controls that were added:`, event.ids);
  });
}

onParagraphAdded

Occurs when the user adds new paragraphs.

TypeScript
Copy
readonly onParagraphAdded: OfficeExtension.EventHandlers<Word.ParagraphAddedEventArgs>;
Event Type

OfficeExtension.EventHandlers<Word.ParagraphAddedEventArgs>

Remarks

API set: WordApi 1.6

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/onadded-event.yaml

// Registers the onParagraphAdded event handler on the document.
await Word.run(async (context) => {
  eventContext = context.document.onParagraphAdded.add(paragraphAdded);
  await context.sync();

  console.log("Added event handler for when paragraphs are added.");
});

...

async function paragraphAdded(event: Word.ParagraphAddedEventArgs) {
  await Word.run(async (context) => {
    console.log(`${event.type} event detected. IDs of paragraphs that were added:`, event.uniqueLocalIds);
  });
}

onParagraphChanged

Occurs when the user changes paragraphs.

TypeScript
Copy
readonly onParagraphChanged: OfficeExtension.EventHandlers<Word.ParagraphChangedEventArgs>;
Event Type

OfficeExtension.EventHandlers<Word.ParagraphChangedEventArgs>

Remarks

API set: WordApi 1.6

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/onchanged-event.yaml

// Registers the onParagraphChanged event handler on the document.
await Word.run(async (context) => {
  eventContext = context.document.onParagraphChanged.add(paragraphChanged);
  await context.sync();

  console.log("Added event handler for when content is changed in paragraphs.");
});

...

async function paragraphChanged(event: Word.ParagraphChangedEventArgs) {
  await Word.run(async (context) => {
    console.log(`${event.type} event detected. IDs of paragraphs where content was changed:`, event.uniqueLocalIds);
  });
}

onParagraphDeleted

Occurs when the user deletes paragraphs.

TypeScript
Copy
readonly onParagraphDeleted: OfficeExtension.EventHandlers<Word.ParagraphDeletedEventArgs>;
Event Type

OfficeExtension.EventHandlers<Word.ParagraphDeletedEventArgs>

Remarks

API set: WordApi 1.6

Examples
TypeScript
Copy
// Link to full sample: https://raw.githubusercontent.com/OfficeDev/office-js-snippets/prod/samples/word/25-paragraph/ondeleted-event.yaml

// Registers the onParagraphDeleted event handler on the document.
await Word.run(async (context) => {
  eventContext = context.document.onParagraphDeleted.add(paragraphDeleted);
  await context.sync();

  console.log("Added event handlers for when paragraphs are deleted.");
});

...

async function paragraphDeleted(event: Word.ParagraphDeletedEventArgs) {
  await Word.run(async (context) => {
    console.log(`${event.type} event detected. IDs of paragraphs that were deleted:`, event.uniqueLocalIds);
  });
}

 Collaborate with us on GitHub
The source for this content can be found on GitHub, where you can also create and review issues and pull requests. For more information, see our contributor guide.

Office Add-ins feedback

Office Add-ins is an open source project. Select a link to provide feedback:

 Open a documentation issue
 Provide product feedback
In this article
Remarks
Properties
Methods
Events
Property Details
Method Details
Event Details

Was this page helpful?

English (United States)
Your Privacy Choices
Theme
AI Disclaimer
Previous Versions
Blog
Contribute
Privacy
Consumer Health Privacy
Terms of Use
Trademarks
© Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts
---
Title: Word JavaScript object model in Office Add-ins - Office Add-ins

URL Source: https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts

Markdown Content:
# Word JavaScript object model in Office Add-ins - Office Add-ins | Microsoft Learn

[Skip to main content](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts#main)[Skip to Ask Learn chat experience](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts#)

## Microsoft Build 2026

June 2-3, 2026

Go deep on real code and real systems in San Francisco and online

[Learn more](https://aka.ms/MSBuild_FY26_BN_MSLearn_Hero)

Dismiss alert

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts#)

![Image 2](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts)

![Image 3](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Analytics](https://learn.microsoft.com/en-us/users/me/analytics/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Register now. Spots filling fast

[Microsoft Build](https://build.microsoft.com/home?wt.mc_ID=msbuild26_ciarmar_corp_np_oo_MSL_reg)
Build, ship, and scale with AI-first tools and platforms.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Register now. Spots filling fast

[Microsoft Build](https://build.microsoft.com/home?wt.mc_ID=msbuild26_ciarmar_corp_np_oo_MSL_reg)
Build, ship, and scale with AI-first tools and platforms.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Register now. Spots filling fast

[Microsoft Build](https://build.microsoft.com/home?wt.mc_ID=msbuild26_ciarmar_corp_np_oo_MSL_reg)
Build, ship, and scale with AI-first tools and platforms.

*   Topics

    *   [Agents](https://learn.microsoft.com/en-us/agents/)
Key concepts and resources for agentic computing 
    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Register now. Spots filling fast

[Microsoft Build](https://build.microsoft.com/home?wt.mc_ID=msbuild26_ciarmar_corp_np_oo_MSL_reg)
Build, ship, and scale with AI-first tools and platforms.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts#)

![Image 4](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts)

![Image 5](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Analytics](https://learn.microsoft.com/en-us/users/me/analytics/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts#)

[Office Add-ins](https://learn.microsoft.com/en-us/office/dev/add-ins/)
*   Guides
    *   [Beginners](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/learning-path-beginner)
    *   [Transition from VSTO](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/learning-path-transition)

*   Office applications
    *   [Excel](https://learn.microsoft.com/en-us/office/dev/add-ins/excel)
    *   [OneNote](https://learn.microsoft.com/en-us/office/dev/add-ins/onenote)
    *   [Outlook](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook)
    *   [PowerPoint](https://learn.microsoft.com/en-us/office/dev/add-ins/powerpoint)
    *   [Project](https://learn.microsoft.com/en-us/office/dev/add-ins/project)
    *   [Visio](https://learn.microsoft.com/en-us/office/dev/add-ins/visio)
    *   [Word](https://learn.microsoft.com/en-us/office/dev/add-ins/word)

*   Resources
    *   [Office Dev Center](https://developer.microsoft.com/office)
    *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/office-add-ins/)
    *   [Samples](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Samples,Office%20Add-ins)
    *   [Tools](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Tools,Office%20Add-ins)
    *   [Videos](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Videos,Podcasts,Office%20Add-ins)
    *   [Community Calls](https://aka.ms/M365DevCalls)
    *   [Developer Program](https://aka.ms/m365devprogram)
    *   [Support](https://developer.microsoft.com/office#officecommunity)
    *   [All Resources](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Office)

*   More
    *   Guides
        *   [Beginners](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/learning-path-beginner)
        *   [Transition from VSTO](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/learning-path-transition)

    *   Office applications
        *   [Excel](https://learn.microsoft.com/en-us/office/dev/add-ins/excel)
        *   [OneNote](https://learn.microsoft.com/en-us/office/dev/add-ins/onenote)
        *   [Outlook](https://learn.microsoft.com/en-us/office/dev/add-ins/outlook)
        *   [PowerPoint](https://learn.microsoft.com/en-us/office/dev/add-ins/powerpoint)
        *   [Project](https://learn.microsoft.com/en-us/office/dev/add-ins/project)
        *   [Visio](https://learn.microsoft.com/en-us/office/dev/add-ins/visio)
        *   [Word](https://learn.microsoft.com/en-us/office/dev/add-ins/word)

    *   Resources
        *   [Office Dev Center](https://developer.microsoft.com/office)
        *   [Blog](https://devblogs.microsoft.com/microsoft365dev/category/office-add-ins/)
        *   [Samples](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Samples,Office%20Add-ins)
        *   [Tools](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Tools,Office%20Add-ins)
        *   [Videos](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Videos,Podcasts,Office%20Add-ins)
        *   [Community Calls](https://aka.ms/M365DevCalls)
        *   [Developer Program](https://aka.ms/m365devprogram)
        *   [Support](https://developer.microsoft.com/office#officecommunity)
        *   [All Resources](https://developer.microsoft.com/microsoft-365/gallery/?filterBy=Office)

[Free account](https://aka.ms/m365devprogram)

Search 

 Suggestions will filter as you type 

*   [Office Add-ins Documentation](https://learn.microsoft.com/en-us/office/dev/add-ins/)
*   [About Office Add-ins](https://learn.microsoft.com/en-us/office/dev/add-ins/overview/office-add-ins)
*   Get started
*   Development lifecycle
*   Excel
*   OneNote
*   Outlook
*   PowerPoint
*   Project
*   Visio
*   Word
    *   [Word add-ins documentation](https://learn.microsoft.com/en-us/office/dev/add-ins/word/)
    *   [Overview](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-programming-overview)
    *   [Build your first Word add-in](https://learn.microsoft.com/en-us/office/dev/add-ins/quickstarts/word-quickstart-yo)
    *   [Word add-in tutorial](https://learn.microsoft.com/en-us/office/dev/add-ins/tutorials/word-tutorial)
    *   [Sample: Import template](https://learn.microsoft.com/en-us/office/dev/add-ins/word/import-template)
    *   [Sample: Manage citations](https://learn.microsoft.com/en-us/office/dev/add-ins/word/citation-management)
    *   [Walkthrough: Add headers when a document opens](https://learn.microsoft.com/en-us/office/dev/add-ins/word/add-headers-on-document-open)
    *   Word JavaScript API
        *   [Overview](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/overview/word-add-ins-reference-overview)
        *   [API reference](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/word-api-reference)
        *   [Word object model](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts)
        *   [Dictionary task pane add-ins](https://learn.microsoft.com/en-us/office/dev/add-ins/word/dictionary-task-pane-add-ins)
        *   [Get the whole document from an add-in](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/get-the-whole-document-from-an-add-in-for-powerpoint-or-word)
        *   [Read and write data to the active selection](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/read-and-write-data-to-the-active-selection-in-a-document-or-spreadsheet)
        *   [Use annotations](https://learn.microsoft.com/en-us/office/dev/add-ins/word/annotations)
        *   [Use fields](https://learn.microsoft.com/en-us/office/dev/add-ins/word/fields-guidance)
        *   [Use search options to find text](https://learn.microsoft.com/en-us/office/dev/add-ins/word/search-option-guidance)
        *   [Use events](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-events)
        *   [When and how to use Office Open XML](https://learn.microsoft.com/en-us/office/dev/add-ins/word/create-better-add-ins-for-word-with-office-open-xml)
        *   [Troubleshoot Word add-ins](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-troubleshooting)

*   Transition from VSTO and COM
*   Resources
*   API reference
*   Add-in only manifest reference
*   Requirement sets

Download PDF

 Table of contents Exit editor mode

1.   [Learn](https://learn.microsoft.com/en-us/ "Learn")
2.   [Microsoft 365](https://learn.microsoft.com/en-us/microsoft-365/ "Microsoft 365")
3.   [Office Add-ins](https://learn.microsoft.com/en-us/office/dev/add-ins/ "Office Add-ins")

1.   [Learn](https://learn.microsoft.com/en-us/)
2.   [Microsoft 365](https://learn.microsoft.com/en-us/microsoft-365/)
3.   [Office Add-ins](https://learn.microsoft.com/en-us/office/dev/add-ins/)

Ask Learn Ask Learn

Reading mode Table of contents[Read in English](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts)Add to Collections Add to plan[Edit](https://github.com/OfficeDev/office-js-docs-pr/blob/main/docs/word/word-add-ins-core-concepts.md)

* * *

Copy Markdown Print

* * *

Note

Access to this page requires authorization. You can try [signing in](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts#) or [changing directories](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts).

Access to this page requires authorization. You can try [changing directories](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts).

# Word JavaScript object model in Office Add-ins

Feedback

 Summarize this article for me 

## In this article

1.   [Office.js APIs for Word](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts#officejs-apis-for-word)
2.   [Word-specific object model](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts#word-specific-object-model)
3.   [See also](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts#see-also)

This article describes concepts that are fundamental to using the [Word JavaScript API](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/overview/word-add-ins-reference-overview) to build add-ins.

[](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts#officejs-apis-for-word)
## Office.js APIs for Word

A Word add-in interacts with objects in Word by using the Office JavaScript API. This includes two JavaScript object models:

*   **Word JavaScript API**: The [Word JavaScript API](https://learn.microsoft.com/en-us/javascript/api/word) provides strongly-typed objects that work with the document, ranges, tables, lists, formatting, and more. To learn about the asynchronous nature of the Word APIs and how they work with the document, see [Using the application-specific API model](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/application-specific-api-model).

*   **Common APIs**: The [Common API](https://learn.microsoft.com/en-us/javascript/api/office) give access to features such as UI, dialogs, and client settings that are common across multiple Office applications. To learn more about using the Common API, see [Common JavaScript API object model](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/office-javascript-api-object-model).

While you'll likely use the Word JavaScript API to develop the majority of functionality in add-ins that target Word, you'll also use objects in the Common API. For example:

*   [Office.Context](https://learn.microsoft.com/en-us/javascript/api/office/office.context): The `Context` object represents the runtime environment of the add-in and provides access to key objects of the API. It consists of document configuration details such as `contentLanguage` and `officeTheme` and also provides information about the add-in's runtime environment such as `host` and `platform`. Additionally, it provides the `requirements.isSetSupported()` method, which you can use to check whether a specified requirement set is supported by the Word application where the add-in is running.
*   [Office.Document](https://learn.microsoft.com/en-us/javascript/api/office/office.document): The `Office.Document` object provides the `getFileAsync()` method, which you can use to download the Word file where the add-in is running. This is separate from the [Word.Document](https://learn.microsoft.com/en-us/javascript/api/word/word.document) object.

![Image 6: Differences between the Word JS API and Common APIs.](https://learn.microsoft.com/en-us/office/dev/add-ins/images/word-js-api-common-api.png)

[](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts#word-specific-object-model)
## Word-specific object model

To understand the Word APIs, you must understand how key components of a document are related to one another.

*   The document contains sections, pages, and document-level entities such as settings and custom XML parts.
*   A section contains a body.
*   A body has paragraphs, content controls, and range objects, among others.
*   A range is a contiguous area of content, including text, whitespace, tables, and images. The [Word.Range](https://learn.microsoft.com/en-us/javascript/api/word/word.range) object contains most of the text manipulation methods.
*   A list contains numbered or bulleted paragraphs.
*   The document is contained in a window.
*   A window has panes. A pane surrounds the visible area of the document.

For the full set of objects supported by the Word JavaScript API, see [Word JavaScript API](https://learn.microsoft.com/en-us/javascript/api/word).

[](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts#see-also)
## See also

*   [Word JavaScript API overview](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/overview/word-add-ins-reference-overview)
*   [Build your first Word add-in](https://learn.microsoft.com/en-us/office/dev/add-ins/quickstarts/word-quickstart-yo)
*   [Word add-in tutorial](https://learn.microsoft.com/en-us/office/dev/add-ins/tutorials/word-tutorial)
*   [Word JavaScript API reference](https://learn.microsoft.com/en-us/javascript/api/word)
*   [Learn about the Microsoft 365 Developer Program](https://aka.ms/m365devprogram)

 Collaborate with us on GitHub 

 The source for this content can be found on GitHub, where you can also create and review issues and pull requests. For more information, see [our contributor guide](https://github.com/OfficeDev/office-js-docs-pr/blob/main/Contributing.md). 

Office Add-ins feedback

Office Add-ins is an open source project. Select a link to provide feedback:

[Open a documentation issue](https://github.com/OfficeDev/office-js-docs-pr/issues/new?template=3_customer-feedback.yml&pageUrl=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Foffice%2Fdev%2Fadd-ins%2Fword%2Fword-add-ins-core-concepts&pageQueryParams=&contentSourceUrl=https%3A%2F%2Fgithub.com%2FOfficeDev%2Foffice-js-docs-pr%2Fblob%2Fmain%2Fdocs%2Fword%2Fword-add-ins-core-concepts.md&documentVersionIndependentId=b01cb6ce-95e9-3682-4d92-7efefa204d55&platformId=fb27925f-cca4-4a8b-2573-59a4680e4431&feedback=%0A%0A%5BEnter+feedback+here%5D%0A&author=%40o365devx&metadata=*+ID%3A+1a8cba22-5199-61d8-c668-a38227ba7e92%0A*+PlatformId%3A+fb27925f-cca4-4a8b-2573-59a4680e4431+%0A*+Service%3A+**word**%0A*+Sub-service%3A+**add-ins**)[Provide product feedback](https://aka.ms/office-addins-dev-questions)

* * *

## Feedback

Was this page helpful?

Yes No

No

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

* * *

## Additional resources

Training

Certification

[Microsoft Office Specialist: Word (Office 2016) - Certifications](https://learn.microsoft.com/en-us/credentials/certifications/mos-word-2016/?source=recommendations)

Demonstrate that you have the skills needed to get the most out of Word 2016 by earning a Microsoft Office Specialist (MOS) certification.

* * *

*   Last updated on 05/30/2025

## In this article

1.   [Office.js APIs for Word](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts#officejs-apis-for-word)
2.   [Word-specific object model](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts#word-specific-object-model)
3.   [See also](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts#see-also)

Was this page helpful?

Need help with this topic?

Want to try using Ask Learn to clarify or guide you through this topic?

Ask Learn Ask Learn

 Suggest a fix? 

## Ask Learn

Preview

Ask Learn is an AI assistant that can answer questions, clarify concepts, and define terms using trusted Microsoft documentation.

Please sign in to use Ask Learn.

[Sign in](https://learn.microsoft.com/en-us/office/dev/add-ins/word/word-add-ins-core-concepts#)

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Foffice%2Fdev%2Fadd-ins%2Fword%2Fword-add-ins-core-concepts)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026




# SOURCE: https://learn.microsoft.com/en-us/office/dev/add-ins/reference/overview/office-javascript-api-reference
---
Title: 404 - Content not found

URL Source: https://learn.microsoft.com/en-us/office/dev/add-ins/reference/overview/office-javascript-api-reference

Warning: Target URL returned error 404: Not Found

Markdown Content:
# 404 - Content not found

[Skip to main content](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/overview/office-javascript-api-reference#main)

This browser is no longer supported.

Upgrade to Microsoft Edge to take advantage of the latest features, security updates, and technical support.

[Download Microsoft Edge](https://go.microsoft.com/fwlink/p/?LinkID=2092881)[More info about Internet Explorer and Microsoft Edge](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)

[Learn](https://learn.microsoft.com/en-us/)[](https://www.microsoft.com/)

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/overview/office-javascript-api-reference#)

![Image 1](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/overview/office-javascript-api-reference)

![Image 2](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/overview/office-javascript-api-reference)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Analytics](https://learn.microsoft.com/en-us/users/me/analytics/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/overview/office-javascript-api-reference#)

[](https://www.microsoft.com/)[Learn](https://learn.microsoft.com/en-us/)

*   Documentation

    *   [All product documentation](https://learn.microsoft.com/en-us/docs/)
    *   [Azure documentation](https://learn.microsoft.com/en-us/azure/?product=popular)
    *   [Dynamics 365 documentation](https://learn.microsoft.com/en-us/dynamics365/)
    *   [Microsoft Copilot documentation](https://learn.microsoft.com/en-us/copilot/)
    *   [Microsoft 365 documentation](https://learn.microsoft.com/en-us/microsoft-365/)
    *   [Power Platform documentation](https://learn.microsoft.com/en-us/power-platform/)
    *   [Code samples](https://learn.microsoft.com/en-us/samples/)
    *   [Troubleshooting documentation](https://learn.microsoft.com/en-us/troubleshoot/)

Register now. Spots filling fast

[Microsoft Build](https://build.microsoft.com/home?wt.mc_ID=msbuild26_ciarmar_corp_np_oo_MSL_reg)
Build, ship, and scale with AI-first tools and platforms.

*   Training & Labs

    *   [All training](https://learn.microsoft.com/en-us/training/)
    *   [Azure training](https://learn.microsoft.com/en-us/training/browse/?products=azure)
    *   [Dynamics 365 training](https://learn.microsoft.com/en-us/training/browse/?products=dynamics-365)
    *   [Microsoft Copilot training](https://learn.microsoft.com/en-us/training/browse/?products=ms-copilot)
    *   [Microsoft 365 training](https://learn.microsoft.com/en-us/training/browse/?products=m365)
    *   [Microsoft Power Platform training](https://learn.microsoft.com/en-us/training/browse/?products=power-platform)
    *   [Labs](https://learn.microsoft.com/en-us/labs/)
    *   [Credentials](https://learn.microsoft.com/en-us/credentials/)
    *   [Career paths](https://learn.microsoft.com/en-us/training/career-paths/)

Register now. Spots filling fast

[Microsoft Build](https://build.microsoft.com/home?wt.mc_ID=msbuild26_ciarmar_corp_np_oo_MSL_reg)
Build, ship, and scale with AI-first tools and platforms.

*   Q&A

    *   [Ask a question](https://learn.microsoft.com/en-us/answers/questions/ask/)
    *   [Azure questions](https://learn.microsoft.com/en-us/answers/tags/133/azure/)
    *   [Windows questions](https://learn.microsoft.com/en-us/answers/tags/60/windows/)
    *   [Microsoft 365 questions](https://learn.microsoft.com/en-us/answers/tags/9/m365/)
    *   [Microsoft Outlook questions](https://learn.microsoft.com/en-us/answers/tags/131/office-outlook/)
    *   [Microsoft Teams questions](https://learn.microsoft.com/en-us/answers/tags/108/office-teams/)
    *   [Popular tags](https://learn.microsoft.com/en-us/answers/tags/)
    *   [All questions](https://learn.microsoft.com/en-us/answers/questions/)

Register now. Spots filling fast

[Microsoft Build](https://build.microsoft.com/home?wt.mc_ID=msbuild26_ciarmar_corp_np_oo_MSL_reg)
Build, ship, and scale with AI-first tools and platforms.

*   Topics

    *   [Agents](https://learn.microsoft.com/en-us/agents/)
Key concepts and resources for agentic computing 
    *   [Artificial intelligence](https://learn.microsoft.com/en-us/ai/)
Learning hub to build AI skills 
    *   [DevOps](https://learn.microsoft.com/en-us/devops/)
DevOps practices, Git version control and Agile methods 
    *   [Learn for Organizations](https://learn.microsoft.com/en-us/training/organizations/)
Curated offerings from Microsoft to boost your team’s technical skills 
    *   [Platform engineering](https://learn.microsoft.com/en-us/platform-engineering/)
Tools from Microsoft and others to build personalized developer experiences 
    *   [Security](https://learn.microsoft.com/en-us/security/)
Guidance to help you tackle security challenges 
    *   [Assessments](https://learn.microsoft.com/en-us/assessments/)
Interactive guidance with custom recommendations 
    *   [Student hub](https://learn.microsoft.com/en-us/training/student-hub/)
Self-paced and interactive training for students 
    *   [Educator center](https://learn.microsoft.com/en-us/training/educator-center/)
Resources for educators to bring technical innovation in their classroom 

Register now. Spots filling fast

[Microsoft Build](https://build.microsoft.com/home?wt.mc_ID=msbuild26_ciarmar_corp_np_oo_MSL_reg)
Build, ship, and scale with AI-first tools and platforms.

 Suggestions will filter as you type 

[Sign in](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/overview/office-javascript-api-reference#)

![Image 3](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/overview/office-javascript-api-reference)

![Image 4](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/overview/office-javascript-api-reference)

*   [Profile](https://learn.microsoft.com/en-us/users/me/activity/)
*   [Analytics](https://learn.microsoft.com/en-us/users/me/analytics/)
*   [Settings](https://learn.microsoft.com/en-us/users/me/settings/)

[Sign out](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/overview/office-javascript-api-reference#)

![Image 5](https://learn.microsoft.com/en-us/media/learn/not-found/learn-not-found-dark-mode.png?branch=main)![Image 6](https://learn.microsoft.com/en-us/media/learn/not-found/learn-not-found-light-mode.png?branch=main)

# 404 - Page not found

We couldn't find this page. You can try [signing in](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/overview/office-javascript-api-reference#), or choosing from the relevant [search results](https://learn.microsoft.com/en-us/search/index?search=office%20dev%20add%20ins%20reference%20overview%20office%20javascript%20api%20reference) below:

We couldn't find this page. You can try [changing directories](https://learn.microsoft.com/en-us/office/dev/add-ins/reference/overview/office-javascript-api-reference#), or choosing from the relevant [search results](https://learn.microsoft.com/en-us/search/index?search=office%20dev%20add%20ins%20reference%20overview%20office%20javascript%20api%20reference) below:

[English (United States)](https://learn.microsoft.com/en-us/locale?target=https%3A%2F%2Flearn.microsoft.com%2Fen-us%2Foffice%2Fdev%2Fadd-ins%2Freference%2Foverview%2Foffice-javascript-api-reference)

[Your Privacy Choices](https://aka.ms/yourcaliforniaprivacychoices)

Theme

*    Light 
*    Dark 
*    High contrast 

*   [AI Disclaimer](https://learn.microsoft.com/en-us/principles-for-ai-generated-content)
*   [Previous Versions](https://learn.microsoft.com/en-us/previous-versions/)
*   [Blog](https://techcommunity.microsoft.com/t5/microsoft-learn-blog/bg-p/MicrosoftLearnBlog)
*   [Contribute](https://learn.microsoft.com/en-us/contribute)
*   [Privacy](https://go.microsoft.com/fwlink/?LinkId=521839)
*   [Consumer Health Privacy](https://go.microsoft.com/fwlink/?linkid=2259814)
*   [Terms of Use](https://learn.microsoft.com/en-us/legal/termsofuse)
*   [Trademarks](https://www.microsoft.com/legal/intellectualproperty/Trademarks/)
*   © Microsoft 2026



