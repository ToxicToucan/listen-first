//! Reads for hours to see whether the voice grows or slows down: `cargo run --release --example long <folder> <list> <rounds>`.
//! A line of the list is `speaker|text`. Prints the memory and the work per second of speech after each round.
use std::time::Instant;
fn memory() -> f64 {
    let status = std::fs::read_to_string("/proc/self/status").unwrap_or_default();
    let line = status
        .lines()
        .find(|l| l.starts_with("VmRSS"))
        .unwrap_or("");
    line.split_whitespace()
        .nth(1)
        .and_then(|n| n.parse::<f64>().ok())
        .unwrap_or(0.0)
        / 1024.0
}
fn main() {
    let a: Vec<String> = std::env::args().collect();
    let pokka = pokka_voice::Pokka::open(std::path::Path::new(&a[1])).unwrap();
    let list = std::fs::read_to_string(&a[2]).unwrap();
    for round in 0..a[3].parse().unwrap() {
        let begun = Instant::now();
        let mut samples = 0;
        for line in list.lines() {
            let (speaker, text) = line.split_once('|').unwrap();
            pokka
                .say(
                    speaker,
                    text,
                    0.0,
                    |p| {
                        samples += p.len();
                        true
                    },
                    |_, _, _| (),
                )
                .unwrap();
        }
        let speech = samples as f64 / 24000.0;
        println!(
            "{round}: {:.0} s of speech, work {:.3}, {:.0} MB",
            speech,
            begun.elapsed().as_secs_f64() / speech,
            memory()
        );
    }
}
