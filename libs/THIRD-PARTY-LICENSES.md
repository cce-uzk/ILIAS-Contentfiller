# Lizenzen der mitgelieferten Bibliotheken

Der ILIAS Content Filler selbst steht unter der GNU General Public License v3.0 (siehe `LICENSE` im Hauptordner).
Im Ordner `libs/` liegen zusätzlich folgende Fremd-Bibliotheken, unverändert und lokal gebündelt
(ILIAS blockiert das Nachladen per CDN). Für sie gelten ihre eigenen Lizenzen:

| Datei | Bibliothek | Version | Lizenz | Quelle |
|---|---|---|---|---|
| `mammoth.min.js` | mammoth.js | – | BSD-2-Clause | https://github.com/mwilliamson/mammoth.js |
| `jszip.min.js` | JSZip (enthält pako) | 3.10.1 | MIT (wahlweise GPLv3; hier genutzt: MIT) | https://github.com/Stuk/jszip |
| `pdf.min.mjs`, `pdf.worker.min.mjs` | PDF.js | 5.7.284 | Apache License 2.0 | https://github.com/mozilla/pdf.js |
| `content/icons.js` (Auszug, als SVG eingebettet) | Bootstrap Icons | 1.11.3 | MIT | https://icons.getbootstrap.com |
| `content/icons.js` (Fragenpool-Icon `icon_qpl`) | ILIAS | – | GPL v3 | https://github.com/ILIAS-eLearning/ILIAS |

Die Schrift *Albert Sans* wird nicht mitgeliefert, sondern aus dem ILIAS-Skin übernommen
(ist sie nicht vorhanden, greift die Systemschrift).

---

## mammoth.js — BSD-2-Clause

```
Copyright (c) 2013, Michael Williamson
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this
   list of conditions and the following disclaimer.
2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE LIABLE FOR
ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND
ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

---

## JSZip — MIT

```
Copyright (c) 2009-2016 Stuart Knightley, David Duponchel, Franz Buchinger, António Afonso

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

JSZip enthält **pako** (MIT), Copyright (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin —
gleicher MIT-Lizenztext wie oben. Siehe https://github.com/nodeca/pako/blob/main/LICENSE

---

## PDF.js — Apache License 2.0

```
Copyright 2024 Mozilla Foundation

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```

Der vollständige Lizenztext liegt in [`LICENSE-pdfjs-Apache-2.0.txt`](LICENSE-pdfjs-Apache-2.0.txt).

---

## Bootstrap Icons — MIT

```
The MIT License (MIT)

Copyright (c) 2019-2024 The Bootstrap Authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

---

## ILIAS Fragenpool-Icon — GPL v3

Das Fragenpool-Icon (`icon_qpl`) stammt aus ILIAS (© ILIAS open source e-Learning e.V.)
und steht wie ILIAS unter der GNU General Public License v3 — derselben Lizenz wie dieses Plugin
(Text siehe `LICENSE` im Hauptordner).
