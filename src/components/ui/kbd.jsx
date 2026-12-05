import React from "react";

export function Kbd(props) {
  return <kbd data-slot="kbd" {...props} />;
}

export function KbdGroup(props) {
  return <span data-slot="kbd-group" role="group" {...props} />;
}
