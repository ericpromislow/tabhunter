TARGET=firefox
VERSION=4.1.0.8

TDIR=build/${TARGET}
TBDIR=$(TDIR)/build
ZIPPER=$(TBDIR)/tabhunter-$(TARGET)-$(VERSION).zip
TDIRS=$(TDIR) $(TDIR)/build $(TDIR)/_locales $(TDIR)/_locales/en $(TDIR)/icons \
	$(TDIR)/popup $(TDIR)/popup/model $(TDIR)/content

SOURCES=$(TDIR) $(TBDIR) $(TDIR)/_locales $(TDIR)/_locales/en		\
		$(TDIR)/icons $(TDIR)/popup				\
		$(TDIR)/_locales/en/messages.json			\
		$(TDIR)/icons/martini-16x16.png				\
		$(TDIR)/icons/martini-24x24.png				\
		$(TDIR)/icons/martini-32x32.png				\
		$(TDIR)/icons/tabhunter-install.png			\
		$(TDIR)/icons/th-128x128.png				\
		$(TDIR)/icons/th-32x32.png $(TDIR)/icons/th-48x48.png	\
		$(TDIR)/icons/th-96x96.png $(TDIR)/LICENSE.txt		\
		$(TDIR)/README.md $(TDIR)/build.sh			\
		$(TDIR)/manifest.json $(TDIR)/content/matchText.js	\
		$(TDIR)/popup/jquery-3.5.1.slim.min.js			\
		$(TDIR)/popup/punycode.js \
		$(TDIR)/popup/prefs.css	\
		$(TDIR)/popup/prefs.html $(TDIR)/popup/prefs.js		\
		$(TDIR)/popup/tabhunter.css				\
		$(TDIR)/popup/tabhunter.html				\
		$(TDIR)/popup/tabhunter.js				\
		$(TDIR)/popup/model/tabdata.js				\
		$(TDIR)/popup/model/groupdata.js				\
		$(TDIR)/popup/groups.js					\
		$(TDIR)/popup/colorpicker.css				\
		$(TDIR)/popup/tabpanels.css

all: build all-firefox all-chrome

all-firefox:
	$(MAKE) -e TARGET=firefox do-firefox

all-chrome:
	$(MAKE) -e TARGET=chrome do-chrome

do-firefox: $(TDIRS) $(ZIPPER)

do-chrome: $(TDIRS) $(TDIR)/popup/browser-polyfill.min.js $(ZIPPER) 

$(ZIPPER): $(SOURCES)
	cd $(TDIR) ; ./build.sh

build:
	mkdir -p $@

$(TDIR) $(TDIR)/build $(TDIR)/_locales $(TDIR)/_locales/en \
		$(TDIR)/icons $(TDIR)/popup $(TDIR)/popup/model $(TDIR)/content:
	mkdir -p $@

$(TDIR)/_locales/en/messages.json: _locales/en/messages.json
	cp $< $@

$(TDIR)/icons/martini-16x16.png: icons/martini-16x16.png
	cp $< $@

$(TDIR)/icons/martini-24x24.png: icons/martini-24x24.png
	cp $< $@

$(TDIR)/icons/martini-32x32.png: icons/martini-32x32.png
	cp $< $@

$(TDIR)/icons/tabhunter-install.png: icons/tabhunter-install.png
	cp $< $@

$(TDIR)/icons/th-128x128.png: icons/th-128x128.png
	cp $< $@

$(TDIR)/icons/th-32x32.png: icons/th-32x32.png
	cp $< $@

$(TDIR)/icons/th-48x48.png: icons/th-48x48.png
	cp $< $@

$(TDIR)/icons/th-96x96.png: icons/th-96x96.png
	cp $< $@

$(TDIR)/LICENSE.txt : LICENSE.txt
	cp $< $@

$(TDIR)/README.md : README.md
	cp $< $@

$(TDIR)/build.sh : build.sh.erb Makefile
	TARGET=${TARGET} VERSION=${VERSION} erb -T 2 $< > $@
	chmod +x $@

$(TDIR)/manifest.json : manifest.json.erb Makefile
	TARGET=${TARGET} VERSION=${VERSION} ruby -rjson -rerb -e 'File.write("$@", JSON.pretty_generate(JSON.parse(ERB.new(File.read("$<"), trim_mode: 2).result)))'

$(TDIR)/popup/browser-polyfill.min.js: popup/browser-polyfill-0.2.1.min.js
	cp $< $@

$(TDIR)/popup/jquery-3.5.1.slim.min.js: popup/jquery-3.5.1.slim.min.js
	cp $< $@

$(TDIR)/popup/punycode.js: popup/punycode.js
	cp $< $@

$(TDIR)/content/matchText.js: content/matchText.js.erb
	TARGET=${TARGET} VERSION=${VERSION} erb -T 2 $< > $@
	node -c $@

$(TDIR)/popup : $(TDIR)/popup/prefs.css $(TDIR)/popup/prefs.js $(TDIR)/popup/tabhunter.css \
		$(TDIR)/popup/tabhunter.html $(TDIR)/popup/tabhunter.js $(TDIR)/popup/tabpanels.css \
		$(TDIR)/popup/prefs.html $(TDIR)/popup/colorpicker.css $(TDIR)/popup/groups.js

$(TDIR)/popup/prefs.css: popup/prefs.css
	cp $< $@

$(TDIR)/popup/prefs.js: popup/prefs.js.erb Makefile
	TARGET=${TARGET} VERSION=${VERSION} erb -T 2 $< > $@
	node -c $@

$(TDIR)/popup/tabhunter.css: popup/tabhunter.css
	cp $< $@

$(TDIR)/popup/tabhunter.html: popup/tabhunter.html.erb popup/_prefs.html.erb Makefile
	TARGET=${TARGET} VERSION=${VERSION} erb -T 2 $< > $@

$(TDIR)/popup/tabhunter.js: popup/tabhunter.js.erb Makefile
	TARGET=${TARGET} VERSION=${VERSION} erb -T 2 $< > $@
	node -c $@

$(TDIR)/popup/groups.js: popup/groups.js
	cp $< $@

$(TDIR)/popup/tabpanels.css: popup/tabpanels.css
	cp $< $@

$(TDIR)/popup/colorpicker.css: popup/colorpicker.css
	cp $< $@

$(TDIR)/popup/prefs.html: popup/prefs.html.erb popup/_prefs.html.erb Makefile
	TARGET=${TARGET} VERSION=${VERSION} erb -T 2 $< > $@

$(TDIR)/popup/model : popup/model

$(TDIR)/popup/model/tabdata.js : popup/model/tabdata.js
	cp $< $@

$(TDIR)/popup/model/groupdata.js : popup/model/groupdata.js
	cp $< $@

tarSource: tabhunter.tgz

tabhunter.tgz: HISTORY.md LICENSE.txt Makefile  README.md _locales/ build.sh.erb content/ defaults/ icons/ m* popup/ screenshots/ updates.md PRIVACY.md
	tar cfz $@ $^
