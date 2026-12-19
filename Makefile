# PWA standards: development of the standards themselves.
#
#   make test          checker and scaffolder tests, plus the template's own unit tests and check
#   make test-browser  the template's end-to-end test in headless Chrome
#   make check-app APP=../my-app   check any app against the standards
#   make new-app DIR=../my-app NAME="My App"   create an app from the template

TEMPLATE := skills/pwa-standards/template

.PHONY: help test test-browser check-app new-app

help:
	@sed -n 's/^#   //p' $(MAKEFILE_LIST)

test:
	node --test "tests/*.test.js"
	$(MAKE) -C $(TEMPLATE) check test

test-browser:
	$(MAKE) -C $(TEMPLATE) test-browser

check-app:
	@test -n "$(APP)" || { echo 'Usage: make check-app APP=../my-app'; exit 1; }
	node $(TEMPLATE)/scripts/check-pwa.mjs "$(APP)"

new-app:
	@test -n "$(DIR)" -a -n "$(NAME)" || { echo 'Usage: make new-app DIR=../my-app NAME="My App"'; exit 1; }
	node skills/pwa-standards/scripts/create-pwa.mjs "$(DIR)" --name "$(NAME)"
