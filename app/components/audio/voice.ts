// Read by the frame loop without forcing a React render per audio sample.
export const voice = {
  portrait:false, speaking:false, listening:false, thinking:false, beat:0,
  energy: null as null | (()=>number),
};
