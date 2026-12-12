#ifndef INKORA_PREVIEW_CORE_H
#define INKORA_PREVIEW_CORE_H
#include <stddef.h>
#include <stdint.h>
void *inkora_core_new(const uint8_t *bytes, size_t count);
char *inkora_core_call(void *core, const uint8_t *bytes, size_t count);
char *inkora_core_grant(void *core, const uint8_t *bytes, size_t count, uint8_t write, uint8_t create);

char *inkora_core_grant_folder(void *core, const uint8_t *bytes, size_t count);
void inkora_core_free(void *core);
void inkora_response_free(char *response);
#endif
