import assert from "node:assert/strict";
import test from "node:test";
import { allowSpeech, requirePasscode, resetPasscodeLimits } from "../src/lib/passcode";

function request(code?: string, ip = "203.0.113.8") {
  const headers = new Headers({ "x-forwarded-for": ip });
  if (code !== undefined) headers.set("x-app-passcode", code);
  return new Request("http://local/api/tables", { headers });
}

test("missing secret fails closed", () => {
  resetPasscodeLimits();
  delete process.env.APP_PASSCODE;
  const denied = requirePasscode(request("1234"));
  assert.equal(denied?.status, 503);
});

test("wrong codes lock after five failures", () => {
  resetPasscodeLimits();
  const sample = `t${Date.now()}`;
  process.env.APP_PASSCODE = sample;
  for (let index = 0; index < 4; index += 1) {
    assert.equal(requirePasscode(request("nope"))?.status, 401);
  }
  assert.equal(requirePasscode(request("nope"))?.status, 401);
  assert.equal(requirePasscode(request(sample))?.status, 429);
  delete process.env.APP_PASSCODE;
});

test("the right code opens the route", () => {
  resetPasscodeLimits();
  const sample = `t${Date.now()}-ok`;
  process.env.APP_PASSCODE = sample;
  assert.equal(requirePasscode(request(sample)), null);
  delete process.env.APP_PASSCODE;
});

test("speech uploads stop after six in a minute", () => {
  resetPasscodeLimits();
  const call = request("unused", "203.0.113.9");
  for (let index = 0; index < 6; index += 1) assert.equal(allowSpeech(call), null);
  assert.equal(allowSpeech(call)?.status, 429);
});
