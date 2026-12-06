import ptts,subprocess
# id, speaker, text
L=[("a","n","Nobody robs Cerberus. Every thief runs right past him. So he waits."),
("b","n","Day one. Day one hundred. Day five hundred. He even made a sign."),
("c","n","Then his three heads fought over who gets the first thief. So hard, the volcano blew up!"),
("d","n","Smash like to send him a thief. Subscribe to give this noob speed."),
("e","n","Day one thousand. A thief!"),
("f","1","Mine!"),("g","2","No, mine!"),("h","3","Mine!"),
("i","n","All three chased. In three different directions. Eggs defended, zero."),
("j","n","But the noob came back. With two more eggs. One for each head."),
("k","n","Comment mine, so they never share."),
("l","1","Mine?")]
t=ptts.TTS("hf://gradium/phonon-31m-en",lang="en",quant="q8")
pit={"n":1.06,"1":0.78,"2":1.0,"3":1.45}
for i,s,x in L:
    t.save("vo/raw.wav",x,voice="Easton")
    p=pit[s]; tempo=(1.14 if s=="n" else 1.05)/p
    f=f"silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,aresample=48000,asetrate={int(48000*p)},aresample=48000,atempo={max(.5,tempo):.3f}"
    subprocess.run(["ffmpeg","-y","-v","error","-i","vo/raw.wav","-af",f,"-ac","1",f"vo/{i}.wav"],check=True)
    d=subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"vo/{i}.wav"]).decode().strip()
    print(i,d)
open("lines.txt","w").write("\n".join("|".join(r) for r in L))
